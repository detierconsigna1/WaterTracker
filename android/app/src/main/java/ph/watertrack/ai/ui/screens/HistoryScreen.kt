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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.History
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import ph.watertrack.ai.data.SafetyRecord
import ph.watertrack.ai.ui.components.BulletList
import ph.watertrack.ai.ui.components.EmptyState
import ph.watertrack.ai.ui.components.RiskBadge
import ph.watertrack.ai.ui.components.SectionCard
import ph.watertrack.ai.vm.AppViewModel
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val historyDateFormat = SimpleDateFormat("MMM d, yyyy · h:mm a", Locale.getDefault())

@Composable
fun HistoryScreen(vm: AppViewModel, onOpenChat: () -> Unit) {
    val history by vm.history.collectAsStateWithLifecycle()
    val chat by vm.chat.collectAsStateWithLifecycle()
    var selected by remember { mutableStateOf<SafetyRecord?>(null) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text(
                text = "History",
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
            Text(
                text = "Saved safety plans and your conversation",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }

        item {
            SectionCard(
                title = "Saved conversation",
                subtitle = "${chat.size} messages stored on this device",
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "Your chat is saved automatically and survives app restarts.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.weight(1f),
                    )
                    TextButton(onClick = onOpenChat) {
                        Text("Open chat")
                    }
                }
            }
        }

        item {
            Text(
                text = "Saved safety plans",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
            )
        }

        if (history.isEmpty()) {
            item {
                EmptyState(
                    icon = Icons.Filled.History,
                    title = "No saved plans yet",
                    message = "Run a Water Safety Check and tap Save to history.",
                )
            }
        } else {
            items(history, key = { it.id }) { record ->
                HistoryCard(
                    record = record,
                    onView = { selected = record },
                    onDelete = { vm.deleteSafety(record.id) },
                )
            }
        }
    }

    val record = selected
    if (record != null) {
        AlertDialog(
            onDismissRequest = { selected = null },
            confirmButton = {
                TextButton(onClick = { selected = null }) {
                    Text("Close")
                }
            },
            title = {
                Text("Saved safety plan")
            },
            text = {
                Column(
                    modifier = Modifier.verticalScroll(rememberScrollState()),
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = historyDateFormat.format(Date(record.createdAt)),
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.weight(1f),
                        )
                        RiskBadge(record.plan.riskLevel)
                    }
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = "${record.input.householdSize} people · ${record.input.waterSource} · ${record.input.riskZone}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    if (record.input.medicalNeeds.isNotBlank()) {
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = "Needs: ${record.input.medicalNeeds}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Spacer(Modifier.height(10.dp))
                    Text(record.plan.summary, style = MaterialTheme.typography.bodyMedium)

                    DetailSection("Treatment steps", record.plan.treatmentSteps)
                    DetailSection("Safe storage", record.plan.storageTips)
                    DetailSection("Warning signs", record.plan.warningSigns)
                    DetailSection("Emergency plan", record.plan.emergencyPlan)
                }
            },
        )
    }
}

@Composable
private fun HistoryCard(
    record: SafetyRecord,
    onView: () -> Unit,
    onDelete: () -> Unit,
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = historyDateFormat.format(Date(record.createdAt)),
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                        text = "${record.input.householdSize} people · ${record.input.waterSource}",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                RiskBadge(record.plan.riskLevel)
            }
            Spacer(Modifier.height(8.dp))
            Text(
                text = record.plan.summary,
                style = MaterialTheme.typography.bodySmall,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (record.isDemo) {
                    Text(
                        text = "Demo sample",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.tertiary,
                        modifier = Modifier.weight(1f),
                    )
                } else {
                    Spacer(Modifier.weight(1f))
                }
                TextButton(onClick = onView) {
                    Text("View")
                }
                IconButton(onClick = onDelete) {
                    Icon(
                        imageVector = Icons.Filled.DeleteOutline,
                        contentDescription = "Delete saved plan",
                        modifier = Modifier.size(20.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun DetailSection(title: String, items: List<String>) {
    if (items.isEmpty()) return
    Spacer(Modifier.height(12.dp))
    Text(
        text = title,
        style = MaterialTheme.typography.titleSmall,
        fontWeight = FontWeight.SemiBold,
    )
    Spacer(Modifier.height(4.dp))
    BulletList(items)
}
