package ph.watertrack.ai.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.BookmarkAdd
import androidx.compose.material.icons.filled.HealthAndSafety
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import ph.watertrack.ai.ai.Prompts
import ph.watertrack.ai.data.SafetyInput
import ph.watertrack.ai.data.SafetyPlan
import ph.watertrack.ai.ui.components.BulletList
import ph.watertrack.ai.ui.components.DropdownField
import ph.watertrack.ai.ui.components.ErrorCard
import ph.watertrack.ai.ui.components.InfoNote
import ph.watertrack.ai.ui.components.ModeChip
import ph.watertrack.ai.ui.components.RiskBadge
import ph.watertrack.ai.ui.components.SectionCard
import ph.watertrack.ai.vm.AppViewModel

@Composable
fun SafetyCheckScreen(vm: AppViewModel) {
    val plan by vm.safetyPlan.collectAsStateWithLifecycle()
    val loading by vm.safetyLoading.collectAsStateWithLifecycle()
    val error by vm.safetyError.collectAsStateWithLifecycle()
    val isDemo by vm.safetyIsDemo.collectAsStateWithLifecycle()
    val saved by vm.safetySaved.collectAsStateWithLifecycle()
    val settings by vm.settings.collectAsStateWithLifecycle()
    val demoActive = !settings.hasApiKey || settings.demoMode

    var householdSize by rememberSaveable { mutableIntStateOf(4) }
    var source by rememberSaveable { mutableStateOf(Prompts.WATER_SOURCES[0]) }
    var zone by rememberSaveable { mutableStateOf(Prompts.RISK_ZONES[0]) }
    var medical by rememberSaveable { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Water Safety Check",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        text = "Embedded AI plan for your household",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                ModeChip(isDemo = demoActive)
            }
        }

        item {
            InfoNote(
                text = "This is an embedded AI workflow, not a chat. Gemini reads your inputs and returns structured JSON that becomes the cards below.",
                icon = Icons.Filled.AutoAwesome,
            )
        }

        item {
            SectionCard(
                title = "Household details",
                subtitle = "The more accurate the inputs, the safer the plan.",
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Household size",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold,
                        )
                        Text(
                            text = "People sharing the water supply",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    IconButton(
                        onClick = { if (householdSize > 1) householdSize-- },
                        enabled = householdSize > 1,
                    ) {
                        Icon(Icons.Filled.Remove, contentDescription = "Decrease household size")
                    }
                    Text(
                        text = householdSize.toString(),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.widthIn(min = 28.dp),
                    )
                    IconButton(
                        onClick = { if (householdSize < 20) householdSize++ },
                        enabled = householdSize < 20,
                    ) {
                        Icon(Icons.Filled.Add, contentDescription = "Increase household size")
                    }
                }

                Spacer(Modifier.height(12.dp))
                DropdownField(
                    label = "Primary water source",
                    options = Prompts.WATER_SOURCES,
                    selected = source,
                    onSelected = { source = it },
                )
                Spacer(Modifier.height(12.dp))
                DropdownField(
                    label = "Barangay risk zone",
                    options = Prompts.RISK_ZONES,
                    selected = zone,
                    onSelected = { zone = it },
                )
                Spacer(Modifier.height(12.dp))
                OutlinedTextField(
                    value = medical,
                    onValueChange = { medical = it },
                    modifier = Modifier.fillMaxWidth(),
                    label = { Text("Medical or vulnerable needs (optional)") },
                    placeholder = { Text("e.g. infant, pregnant, elderly, immunocompromised") },
                    minLines = 2,
                    maxLines = 4,
                )
                Spacer(Modifier.height(16.dp))
                Button(
                    onClick = {
                        vm.generateSafety(
                            SafetyInput(
                                householdSize = householdSize,
                                waterSource = source,
                                riskZone = zone,
                                medicalNeeds = medical.trim(),
                            )
                        )
                    },
                    enabled = !loading,
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.AutoAwesome,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(if (loading) "Generating…" else "Generate safety plan")
                }
            }
        }

        if (loading) {
            item {
                Surface(
                    color = MaterialTheme.colorScheme.secondaryContainer,
                    shape = RoundedCornerShape(16.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(20.dp),
                            strokeWidth = 2.dp,
                        )
                        Spacer(Modifier.width(12.dp))
                        Text(
                            text = "Gemini is building your household plan…",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSecondaryContainer,
                        )
                    }
                }
            }
        }

        if (error != null) {
            item { ErrorCard(message = error!!, onRetry = { vm.retrySafety() }) }
        }

        if (plan != null && !loading) {
            item {
                SafetyPlanView(
                    plan = plan!!,
                    isDemo = isDemo,
                    saved = saved,
                    onSave = { vm.saveSafety() },
                )
            }
        }

        if (plan == null && !loading && error == null) {
            item {
                InfoNote(
                    text = "The plan covers treatment steps, safe storage, warning signs, and an emergency plan. It is general guidance and does not replace a water test or a health worker.",
                    icon = Icons.Filled.HealthAndSafety,
                )
            }
        }
    }
}

@Composable
private fun SafetyPlanView(
    plan: SafetyPlan,
    isDemo: Boolean,
    saved: Boolean,
    onSave: () -> Unit,
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "Household water-safety plan",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.weight(1f),
                )
                RiskBadge(plan.riskLevel)
            }
            if (isDemo) {
                Spacer(Modifier.height(6.dp))
                Text(
                    text = "Demo Mode sample · add a Gemini key for a live plan",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.tertiary,
                )
            }
            Spacer(Modifier.height(10.dp))
            Text(
                text = plan.summary,
                style = MaterialTheme.typography.bodyMedium,
            )

            PlanSection(title = "Treatment steps", items = plan.treatmentSteps)
            PlanSection(title = "Safe storage", items = plan.storageTips)
            PlanSection(title = "Warning signs", items = plan.warningSigns)
            PlanSection(title = "Emergency plan", items = plan.emergencyPlan)

            Spacer(Modifier.height(16.dp))
            if (saved) {
                Text(
                    text = "Saved to History ✓",
                    style = MaterialTheme.typography.bodyMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.primary,
                )
            } else {
                Button(
                    onClick = onSave,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Icon(
                        imageVector = Icons.Filled.BookmarkAdd,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(8.dp))
                    Text("Save to history")
                }
            }
        }
    }
}

@Composable
private fun PlanSection(title: String, items: List<String>) {
    if (items.isEmpty()) return
    Spacer(Modifier.height(14.dp))
    Text(
        text = title,
        style = MaterialTheme.typography.titleSmall,
        fontWeight = FontWeight.SemiBold,
    )
    Spacer(Modifier.height(6.dp))
    BulletList(items)
}
