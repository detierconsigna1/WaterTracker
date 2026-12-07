package ph.watertrack.ai.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.settingsDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "watertrack_settings"
)

class SettingsStore(private val context: Context) {

    val settings: Flow<AppSettings> = context.settingsDataStore.data.map { prefs ->
        AppSettings(
            demoMode = prefs[DEMO_MODE] ?: true,
            onboarded = prefs[ONBOARDED] ?: false,
            model = prefs[MODEL] ?: AppSettings.DEFAULT_MODEL,
        )
    }

    suspend fun setOnboarded(value: Boolean) {
        context.settingsDataStore.edit { it[ONBOARDED] = value }
    }

    suspend fun setDemoMode(value: Boolean) {
        context.settingsDataStore.edit { it[DEMO_MODE] = value }
    }

    suspend fun setModel(value: String) {
        context.settingsDataStore.edit { it[MODEL] = value }
    }

    private companion object {
        val DEMO_MODE = booleanPreferencesKey("demo_mode")
        val ONBOARDED = booleanPreferencesKey("onboarded")
        val MODEL = stringPreferencesKey("model")
    }
}
