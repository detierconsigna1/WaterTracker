package ph.watertrack.ai.ai

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import ph.watertrack.ai.data.ChatMessage
import ph.watertrack.ai.data.SafetyInput
import ph.watertrack.ai.data.SafetyPlan
import ph.watertrack.ai.data.safetyPlanFromJson
import java.io.IOException
import java.util.concurrent.TimeUnit

class GeminiException(message: String) : Exception(message)

/**
 * Thin Gemini REST client. The API key is sent in the x-goog-api-key header
 * (never in the URL and never written to logs).
 */
class GeminiClient {

    private val client = OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .writeTimeout(30, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()

    suspend fun chat(
        apiKey: String,
        model: String,
        history: List<ChatMessage>,
        prompt: String,
    ): Result<String> = withContext(Dispatchers.IO) {
        try {
            val contents = JSONArray()
            history.takeLast(12).forEach { message ->
                if (message.text.isBlank()) return@forEach
                contents.put(
                    JSONObject()
                        .put("role", if (message.role == "user") "user" else "model")
                        .put(
                            "parts",
                            JSONArray().put(JSONObject().put("text", message.text))
                        )
                )
            }
            contents.put(
                JSONObject()
                    .put("role", "user")
                    .put("parts", JSONArray().put(JSONObject().put("text", prompt)))
            )

            val body = JSONObject()
                .put(
                    "systemInstruction",
                    JSONObject().put(
                        "parts",
                        JSONArray().put(JSONObject().put("text", Prompts.CHAT_SYSTEM))
                    )
                )
                .put("contents", contents)
                .put(
                    "generationConfig",
                    JSONObject()
                        .put("temperature", 0.6)
                        .put("topP", 0.9)
                        .put("maxOutputTokens", 1024)
                )

            Result.success(execute(apiKey, model, body))
        } catch (e: GeminiException) {
            Result.failure(e)
        } catch (e: IOException) {
            Result.failure(
                GeminiException(
                    "No internet connection. Check your network and retry, or switch on Demo Mode."
                )
            )
        } catch (e: Exception) {
            Result.failure(
                GeminiException("The AI response could not be read. Please retry. (${e.message ?: "unknown error"})")
            )
        }
    }

    suspend fun safetyPlan(
        apiKey: String,
        model: String,
        input: SafetyInput,
    ): Result<SafetyPlan> = withContext(Dispatchers.IO) {
        try {
            val userPrompt = """
                Household size: ${input.householdSize}
                Primary water source: ${input.waterSource}
                Barangay risk zone: ${input.riskZone}
                Medical or vulnerable needs: ${input.medicalNeeds.ifBlank { "None reported" }}
            """.trimIndent()

            val body = JSONObject()
                .put(
                    "systemInstruction",
                    JSONObject().put(
                        "parts",
                        JSONArray().put(JSONObject().put("text", Prompts.SAFETY_SYSTEM))
                    )
                )
                .put(
                    "contents",
                    JSONArray().put(
                        JSONObject()
                            .put("role", "user")
                            .put("parts", JSONArray().put(JSONObject().put("text", userPrompt)))
                    )
                )
                .put(
                    "generationConfig",
                    JSONObject()
                        .put("temperature", 0.4)
                        .put("maxOutputTokens", 1400)
                        .put("responseMimeType", "application/json")
                        .put("responseSchema", safetySchema())
                )

            val text = execute(apiKey, model, body)
            val cleaned = text.trim()
                .removePrefix("```json")
                .removePrefix("```")
                .removeSuffix("```")
                .trim()
            val plan = safetyPlanFromJson(JSONObject(cleaned))
            if (plan.summary.isBlank() && plan.treatmentSteps.isEmpty()) {
                Result.failure(GeminiException("The AI returned an incomplete plan. Please retry."))
            } else {
                Result.success(plan)
            }
        } catch (e: GeminiException) {
            Result.failure(e)
        } catch (e: IOException) {
            Result.failure(
                GeminiException(
                    "No internet connection. Check your network and retry, or switch on Demo Mode."
                )
            )
        } catch (e: Exception) {
            Result.failure(
                GeminiException("The safety plan could not be read. Please retry. (${e.message ?: "unknown error"})")
            )
        }
    }

    private fun execute(apiKey: String, model: String, body: JSONObject): String {
        val request = Request.Builder()
            .url("https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent")
            .addHeader("x-goog-api-key", apiKey)
            .addHeader("Content-Type", "application/json")
            .post(body.toString().toRequestBody(JSON_MEDIA_TYPE))
            .build()

        client.newCall(request).execute().use { response ->
            val raw = response.body?.string().orEmpty()
            if (!response.isSuccessful) {
                val apiMessage = runCatching {
                    JSONObject(raw).optJSONObject("error")?.optString("message")
                }.getOrNull()
                throw GeminiException(friendlyError(response.code, apiMessage))
            }

            val root = JSONObject(raw)
            val text = root.optJSONArray("candidates")
                ?.optJSONObject(0)
                ?.optJSONObject("content")
                ?.optJSONArray("parts")
                ?.optJSONObject(0)
                ?.optString("text")

            if (text.isNullOrBlank()) {
                val blockReason = root.optJSONObject("promptFeedback")?.optString("blockReason")
                throw GeminiException(
                    if (!blockReason.isNullOrBlank()) {
                        "Gemini blocked this request ($blockReason). Please rephrase it."
                    } else {
                        "Gemini returned an empty response. Please retry."
                    }
                )
            }
            return text
        }
    }

    private fun friendlyError(code: Int, apiMessage: String?): String = when (code) {
        400 -> "Gemini rejected the request. Check that your API key is valid and the selected model is available."
        401, 403 -> "Your Gemini API key was not accepted. Open Settings and paste a valid key."
        404 -> "The selected Gemini model was not found. Choose another model in Settings."
        429 -> "Gemini rate limit reached. Wait a moment and retry, or switch on Demo Mode."
        in 500..599 -> "Gemini is temporarily unavailable. Please retry in a moment."
        else -> apiMessage?.takeIf { it.isNotBlank() } ?: "Gemini request failed (HTTP $code)."
    }

    private fun safetySchema(): JSONObject {
        fun text() = JSONObject().put("type", "STRING")
        fun textList() = JSONObject()
            .put("type", "ARRAY")
            .put("items", JSONObject().put("type", "STRING"))

        return JSONObject()
            .put("type", "OBJECT")
            .put(
                "properties",
                JSONObject()
                    .put("riskLevel", text())
                    .put("summary", text())
                    .put("treatmentSteps", textList())
                    .put("storageTips", textList())
                    .put("warningSigns", textList())
                    .put("emergencyPlan", textList())
            )
            .put(
                "required",
                JSONArray(
                    listOf(
                        "riskLevel",
                        "summary",
                        "treatmentSteps",
                        "storageTips",
                        "warningSigns",
                        "emergencyPlan"
                    )
                )
            )
    }

    private companion object {
        val JSON_MEDIA_TYPE = "application/json; charset=utf-8".toMediaType()
    }
}
