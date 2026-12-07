package ph.watertrack.ai.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DeleteSweep
import androidx.compose.material.icons.filled.Key
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import ph.watertrack.ai.data.AppSettings
import ph.watertrack.ai.ui.components.DropdownField
import ph.watertrack.ai.ui.components.InfoNote
import ph.watertrack.ai.ui.components.ModeChip
import ph.watertrack.ai.ui.components.SectionCard
import ph.watertrack.ai.vm.AppViewModel

@Composable
fun SettingsScreen(vm: AppViewModel) {
    val settings by vm.settings.collectAsStateWithLifecycle()
    val demoActive = !settings.hasApiKey || settings.demoMode

    var keyInput by rememberSaveable { mutableStateOf("") }
    var showKey by rememberSaveable { mutableStateOf(false) }
    var message by rememberSaveable { mutableStateOf<String?>(null) }
    var confirmClear by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Settings",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                )
                Text(
                    text = "AI mode, key security, and local data",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            ModeChip(isDemo = demoActive)
        }

        SectionCard(
            title = "Gemini API key",
            subtitle = "Stored encrypted on this device. Never committed to Git.",
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = Icons.Filled.Lock,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                    tint = if (settings.hasApiKey) {
                        MaterialTheme.colorScheme.primary
                    } else {
                        MaterialTheme.colorScheme.onSurfaceVariant
                    },
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = if (settings.hasApiKey) {
                        "A Gemini key is stored securely on this device."
                    } else {
                        "No key saved — Demo Mode is active."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Spacer(Modifier.height(12.dp))
            OutlinedTextField(
                value = keyInput,
                onValueChange = { keyInput = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Gemini API key") },
                placeholder = { Text("Paste the key from Google AI Studio") },
                singleLine = true,
                visualTransformation = if (showKey) {
                    VisualTransformation.None
                } else {
                    PasswordVisualTransformation()
                },
                leadingIcon = {
                    Icon(Icons.Filled.Key, contentDescription = null)
                },
                trailingIcon = {
                    IconButton(onClick = { showKey = !showKey }) {
                        Icon(
                            imageVector = if (showKey) {
                                Icons.Filled.VisibilityOff
                            } else {
                                Icons.Filled.Visibility
                            },
                            contentDescription = if (showKey) "Hide key" else "Show key",
                        )
                    }
                },
            )
            Spacer(Modifier.height(12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(
                    onClick = {
                        message = if (vm.saveApiKey(keyInput)) {
                            keyInput = ""
                            "Key saved securely. Live AI is now enabled."
                        } else {
                            "That key looks too short. Paste the full key from Google AI Studio."
                        }
                    },
                    enabled = keyInput.trim().length >= 20,
                ) {
                    Text("Save key")
                }
                if (settings.hasApiKey) {
                    OutlinedButton(
                        onClick = {
                            vm.removeApiKey()
                            message = "Key removed. Demo Mode is active again."
                        },
                    ) {
                        Text("Remove key")
                    }
                }
            }
            if (message != null) {
                Spacer(Modifier.height(8.dp))
                Text(
                    text = message!!,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.primary,
                )
            }
            Spacer(Modifier.height(12.dp))
            InfoNote(
                text = "Create a free key at aistudio.google.com. The key is encrypted with an AES-256 Android Keystore key and is excluded from backups.",
                icon = Icons.Filled.Security,
            )
        }

        SectionCard(
            title = "AI mode",
            subtitle = "Demo Mode is clearly labelled everywhere it is used.",
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Force Demo Mode",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold,
                    )
                    Text(
                        text = if (settings.hasApiKey) {
                            "Turn this on to use offline sample answers even when a key is saved."
                        } else {
                            "Add a key first. Until then, every answer is a labelled demo sample."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
                Switch(
                    checked = settings.demoMode,
                    onCheckedChange = { vm.setDemoMode(it) },
                    enabled = settings.hasApiKey,
                )
            }
        }

        SectionCard(
            title = "Gemini model",
            subtitle = "gemini-2.5-flash is the recommended default for this project.",
        ) {
            DropdownField(
                label = "Model",
                options = AppSettings.MODELS,
                selected = settings.model,
                onSelected = { vm.setModel(it) },
            )
        }

        SectionCard(
            title = "Local data",
            subtitle = "Chat history and safety plans are stored in on-device SQLite.",
        ) {
            OutlinedButton(
                onClick = {
                    vm.clearChat()
                    message = "Conversation cleared."
                },
                modifier = Modifier.fillMaxWidth(),
            ) {
                Icon(
                    imageVector = Icons.Filled.DeleteSweep,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp),
                )
                Spacer(Modifier.width(8.dp))
                Text("Clear conversation")
            }
            Spacer(Modifier.height(10.dp))
            OutlinedButton(
                onClick = { confirmClear = true },
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("Clear all saved data")
            }
        }

        SectionCard(
            title = "About WaterTrack AI",
            subtitle = "ITMSD 1 Final Project",
        ) {
            Text(
                text = "Version 1.0 · Native Android",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = "Kotlin · Jetpack Compose · Material 3 · Gemini API · SQLite",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = "AI assistance, prompts, bugs fixed, and device tests are documented in AI_LOG.md in the repository.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = "WaterTrack AI gives general water-safety guidance. It is not a medical device and does not replace a water test or a health worker.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }

    if (confirmClear) {
        AlertDialog(
            onDismissRequest = { confirmClear = false },
            title = { Text("Clear all saved data?") },
            text = {
                Text("This deletes your saved conversation and all safety plans from this device. Your API key stays in Settings.")
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        vm.clearAllData()
                        confirmClear = false
                        message = "All local data cleared."
                    },
                ) {
                    Text("Clear")
                }
            },
            dismissButton = {
                TextButton(onClick = { confirmClear = false }) {
                    Text("Cancel")
                }
            },
        )
    }
}
