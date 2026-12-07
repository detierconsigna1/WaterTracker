package ph.watertrack.ai.ai

import ph.watertrack.ai.data.SafetyInput
import ph.watertrack.ai.data.SafetyPlan

/**
 * Offline sample content used ONLY when no API key is configured or the user
 * explicitly turns on Demo Mode. Every demo response is labelled in the UI.
 */
object DemoResponses {

    fun chat(prompt: String): String {
        val p = prompt.lowercase()
        return when {
            "store" in p || "storage" in p || "container" in p -> """
                Demo Mode sample (not a live Gemini answer).

                Safe storage basics:
                1. Use a clean, covered container with a narrow opening and a tap or ladle.
                2. Wash the container with soap and safe water, then rinse and air-dry.
                3. Keep it off the floor and away from chemicals or pets.
                4. Label the date and use stored water within 2 days when possible.
                5. Never dip cups or hands into the container; pour instead.

                Add your Gemini API key in Settings to get live, personalised guidance.
            """.trimIndent()

            "cloudy" in p || "well" in p || "murky" in p -> """
                Demo Mode sample (not a live Gemini answer).

                Cloudy well water:
                1. Stop drinking it until it settles and is treated.
                2. Let it stand, then filter through a clean cloth into a clean container.
                3. Boil at a rolling boil for at least 1 minute, or use approved chlorine drops.
                4. Store it covered and use a clean ladle.
                5. Ask your barangay health worker to test the well, especially after flooding.

                If anyone has diarrhoea or fever, seek medical help.
            """.trimIndent()

            "sign" in p || "unsafe" in p || "safe" in p -> """
                Demo Mode sample (not a live Gemini answer).

                Signs water may be unsafe:
                - Cloudy, coloured, or bad-smelling water.
                - Visible particles, oil, or foam.
                - Diarrhoea or stomach illness in the household.
                - Water came from a flooded or damaged source.
                - No recent test result for a well or refilling station.

                When in doubt, use a safe alternative source or treat the water before drinking.
            """.trimIndent()

            else -> """
                Demo Mode sample (not a live Gemini answer).

                For safer drinking water at home:
                1. Use the safest available source (refilling station or treated piped water).
                2. Boil water at a rolling boil for at least 1 minute, then cool covered.
                3. If boiling is not possible, use approved chlorine or a certified filter.
                4. Store water in a clean, covered container with a tap or ladle.
                5. Wash hands with soap before handling water or food.

                Add your Gemini API key in Settings to get live answers for your exact situation.
            """.trimIndent()
        }
    }

    fun safety(input: SafetyInput): SafetyPlan {
        val highRisk = input.riskZone.startsWith("High") ||
            input.riskZone.startsWith("Coastal") ||
            input.waterSource.contains("creek", ignoreCase = true) ||
            input.waterSource.contains("Unknown", ignoreCase = true)

        val risk = when {
            highRisk && input.householdSize >= 6 -> "High"
            highRisk -> "Moderate"
            else -> "Low"
        }

        return SafetyPlan(
            riskLevel = risk,
            summary = "Demo Mode sample. This household uses ${input.waterSource.lowercase()} in a ${input.riskZone.lowercase()} zone, so treatment and safe storage should be checked daily.",
            treatmentSteps = listOf(
                "Use the safest available source; avoid untreated creek or flood-affected water.",
                "Boil water at a rolling boil for at least 1 minute, then cool it covered.",
                "If boiling is not possible, use approved chlorine drops and follow the label dose.",
                "Clean and rinse storage containers before every refill.",
                "Ask your barangay health worker for a water test after flooding or repairs.",
            ),
            storageTips = listOf(
                "Use a covered container with a narrow opening, tap, or clean ladle.",
                "Keep containers off the floor and away from chemicals and pets.",
                "Label the collection date and use stored water within 2 days when possible.",
                "Never dip hands or used cups into drinking-water containers.",
            ),
            warningSigns = listOf(
                "Water is cloudy, coloured, or smells bad.",
                "Anyone in the household has diarrhoea, vomiting, or fever.",
                "Water came from a flooded, damaged, or unknown source.",
                "A well or refilling station has no recent test result.",
            ),
            emergencyPlan = listOf(
                "Contact your barangay health worker or emergency hotline for advice.",
                "Switch to bottled or refilling-station water until the source is cleared.",
                "Keep at least 2 days of treated water per person if a supply disruption is likely.",
                "Take anyone with severe symptoms to the nearest health facility.",
            ),
        )
    }
}
