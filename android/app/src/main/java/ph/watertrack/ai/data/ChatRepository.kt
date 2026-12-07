package ph.watertrack.ai.data

import android.content.ContentValues
import org.json.JSONArray
import org.json.JSONObject

class ChatRepository(private val dbHelper: DbHelper) {

    fun loadChat(): List<ChatMessage> {
        val out = mutableListOf<ChatMessage>()
        dbHelper.readableDatabase.query(
            "chat_messages",
            arrayOf("id", "role", "text", "created_at", "is_demo"),
            null, null, null, null, "id ASC"
        ).use { c ->
            while (c.moveToNext()) {
                out += ChatMessage(
                    id = c.getLong(0),
                    role = c.getString(1),
                    text = c.getString(2),
                    createdAt = c.getLong(3),
                    isDemo = c.getInt(4) == 1,
                )
            }
        }
        return out
    }

    fun addChat(message: ChatMessage): Long {
        val values = ContentValues().apply {
            put("role", message.role)
            put("text", message.text)
            put("created_at", message.createdAt)
            put("is_demo", if (message.isDemo) 1 else 0)
        }
        return dbHelper.writableDatabase.insert("chat_messages", null, values)
    }

    fun deleteChat(id: Long) {
        dbHelper.writableDatabase.delete("chat_messages", "id = ?", arrayOf(id.toString()))
    }

    fun clearChat() {
        dbHelper.writableDatabase.delete("chat_messages", null, null)
    }

    fun saveSafety(input: SafetyInput, plan: SafetyPlan, isDemo: Boolean): Long {
        val values = ContentValues().apply {
            put("household_size", input.householdSize)
            put("water_source", input.waterSource)
            put("risk_zone", input.riskZone)
            put("medical_needs", input.medicalNeeds)
            put("plan_json", plan.toJson().toString())
            put("created_at", System.currentTimeMillis())
            put("is_demo", if (isDemo) 1 else 0)
        }
        return dbHelper.writableDatabase.insert("safety_records", null, values)
    }

    fun loadSafety(): List<SafetyRecord> {
        val out = mutableListOf<SafetyRecord>()
        dbHelper.readableDatabase.query(
            "safety_records",
            arrayOf(
                "id", "household_size", "water_source", "risk_zone",
                "medical_needs", "plan_json", "created_at", "is_demo"
            ),
            null, null, null, null, "id DESC"
        ).use { c ->
            while (c.moveToNext()) {
                val plan = runCatching { safetyPlanFromJson(JSONObject(c.getString(5))) }.getOrNull()
                    ?: continue
                out += SafetyRecord(
                    id = c.getLong(0),
                    input = SafetyInput(
                        householdSize = c.getInt(1),
                        waterSource = c.getString(2),
                        riskZone = c.getString(3),
                        medicalNeeds = c.getString(4),
                    ),
                    plan = plan,
                    createdAt = c.getLong(6),
                    isDemo = c.getInt(7) == 1,
                )
            }
        }
        return out
    }

    fun deleteSafety(id: Long) {
        dbHelper.writableDatabase.delete("safety_records", "id = ?", arrayOf(id.toString()))
    }

    fun clearAll() {
        dbHelper.writableDatabase.delete("chat_messages", null, null)
        dbHelper.writableDatabase.delete("safety_records", null, null)
    }
}

fun SafetyPlan.toJson(): JSONObject = JSONObject().apply {
    put("riskLevel", riskLevel)
    put("summary", summary)
    put("treatmentSteps", JSONArray(treatmentSteps))
    put("storageTips", JSONArray(storageTips))
    put("warningSigns", JSONArray(warningSigns))
    put("emergencyPlan", JSONArray(emergencyPlan))
}

fun safetyPlanFromJson(obj: JSONObject): SafetyPlan = SafetyPlan(
    riskLevel = obj.optString("riskLevel", "Unknown"),
    summary = obj.optString("summary", ""),
    treatmentSteps = obj.optJSONArray("treatmentSteps").toStringList(),
    storageTips = obj.optJSONArray("storageTips").toStringList(),
    warningSigns = obj.optJSONArray("warningSigns").toStringList(),
    emergencyPlan = obj.optJSONArray("emergencyPlan").toStringList(),
)

private fun JSONArray?.toStringList(): List<String> {
    if (this == null) return emptyList()
    val out = mutableListOf<String>()
    for (i in 0 until length()) {
        val value = optString(i, "").trim()
        if (value.isNotEmpty()) out += value
    }
    return out
}
