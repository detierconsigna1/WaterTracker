package ph.watertrack.ai

import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import ph.watertrack.ai.ai.DemoResponses
import ph.watertrack.ai.data.SafetyInput
import ph.watertrack.ai.data.safetyPlanFromJson

class LogicTest {

    @Test
    fun demoChatIsClearlyLabelled() {
        val reply = DemoResponses.chat("How do I store drinking water?")
        assertTrue(reply.contains("Demo Mode sample"))
        assertTrue(reply.contains("Add your Gemini API key"))
    }

    @Test
    fun demoSafetyPlanHasEverySection() {
        val plan = DemoResponses.safety(
            SafetyInput(
                householdSize = 5,
                waterSource = "Deep well or hand pump",
                riskZone = "High — frequent flooding",
                medicalNeeds = "Infant in the household",
            )
        )
        assertTrue(plan.riskLevel.isNotBlank())
        assertTrue(plan.summary.isNotBlank())
        assertTrue(plan.treatmentSteps.isNotEmpty())
        assertTrue(plan.storageTips.isNotEmpty())
        assertTrue(plan.warningSigns.isNotEmpty())
        assertTrue(plan.emergencyPlan.isNotEmpty())
    }

    @Test
    fun structuredJsonParsesIntoPlan() {
        val json = JSONObject(
            """
            {
              "riskLevel": "High",
              "summary": "Flood-affected well water needs treatment.",
              "treatmentSteps": ["Boil for 1 minute", "Cool covered"],
              "storageTips": ["Use a covered container"],
              "warningSigns": ["Cloudy water"],
              "emergencyPlan": ["Contact the barangay health worker"]
            }
            """.trimIndent()
        )
        val plan = safetyPlanFromJson(json)
        assertEquals("High", plan.riskLevel)
        assertEquals(listOf("Boil for 1 minute", "Cool covered"), plan.treatmentSteps)
        assertEquals(listOf("Contact the barangay health worker"), plan.emergencyPlan)
    }
}
