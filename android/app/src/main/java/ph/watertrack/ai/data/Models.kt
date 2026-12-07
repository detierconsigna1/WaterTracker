package ph.watertrack.ai.data

/** A single chat bubble. Role is either "user" or "model". */
data class ChatMessage(
    val id: Long = 0L,
    val role: String,
    val text: String,
    val createdAt: Long = System.currentTimeMillis(),
    val isDemo: Boolean = false,
)

/** Inputs collected on the Water Safety Check screen. */
data class SafetyInput(
    val householdSize: Int,
    val waterSource: String,
    val riskZone: String,
    val medicalNeeds: String,
)

/** Structured output returned by Gemini for the embedded safety check. */
data class SafetyPlan(
    val riskLevel: String,
    val summary: String,
    val treatmentSteps: List<String>,
    val storageTips: List<String>,
    val warningSigns: List<String>,
    val emergencyPlan: List<String>,
)

/** A saved safety check shown in History. */
data class SafetyRecord(
    val id: Long,
    val input: SafetyInput,
    val plan: SafetyPlan,
    val createdAt: Long,
    val isDemo: Boolean,
)

/** Settings that are safe to keep in plain DataStore. The API key lives in the Keystore. */
data class AppSettings(
    val hasApiKey: Boolean = false,
    val demoMode: Boolean = true,
    val onboarded: Boolean = false,
    val model: String = DEFAULT_MODEL,
) {
    companion object {
        const val DEFAULT_MODEL = "gemini-2.5-flash"
        val MODELS = listOf(
            "gemini-2.5-flash",
            "gemini-2.5-flash-lite",
            "gemini-2.0-flash",
        )
    }
}
