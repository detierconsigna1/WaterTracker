package ph.watertrack.ai.vm

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import ph.watertrack.ai.ai.DemoResponses
import ph.watertrack.ai.ai.GeminiClient
import ph.watertrack.ai.data.AppSettings
import ph.watertrack.ai.data.ChatMessage
import ph.watertrack.ai.data.ChatRepository
import ph.watertrack.ai.data.DbHelper
import ph.watertrack.ai.data.SafetyInput
import ph.watertrack.ai.data.SafetyPlan
import ph.watertrack.ai.data.SafetyRecord
import ph.watertrack.ai.data.SecureKeyStore
import ph.watertrack.ai.data.SettingsStore

class AppViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = ChatRepository(DbHelper(application))
    private val settingsStore = SettingsStore(application)
    private val keyStore = SecureKeyStore(application)
    private val gemini = GeminiClient()

    private val _settings = MutableStateFlow(AppSettings())
    val settings = _settings.asStateFlow()

    private val _ready = MutableStateFlow(false)
    val ready = _ready.asStateFlow()

    private val _chat = MutableStateFlow<List<ChatMessage>>(emptyList())
    val chat = _chat.asStateFlow()

    private val _chatLoading = MutableStateFlow(false)
    val chatLoading = _chatLoading.asStateFlow()

    private val _chatError = MutableStateFlow<String?>(null)
    val chatError = _chatError.asStateFlow()

    private val _safetyInput = MutableStateFlow<SafetyInput?>(null)
    val safetyInput = _safetyInput.asStateFlow()

    private val _safetyPlan = MutableStateFlow<SafetyPlan?>(null)
    val safetyPlan = _safetyPlan.asStateFlow()

    private val _safetyLoading = MutableStateFlow(false)
    val safetyLoading = _safetyLoading.asStateFlow()

    private val _safetyError = MutableStateFlow<String?>(null)
    val safetyError = _safetyError.asStateFlow()

    private val _safetyIsDemo = MutableStateFlow(false)
    val safetyIsDemo = _safetyIsDemo.asStateFlow()

    private val _safetySaved = MutableStateFlow(false)
    val safetySaved = _safetySaved.asStateFlow()

    private val _history = MutableStateFlow<List<SafetyRecord>>(emptyList())
    val history = _history.asStateFlow()

    init {
        viewModelScope.launch {
            settingsStore.settings.collect { stored ->
                val hasKey = withContext(Dispatchers.IO) { keyStore.hasKey() }
                _settings.value = stored.copy(hasApiKey = hasKey)
                _ready.value = true
            }
        }
        viewModelScope.launch(Dispatchers.IO) {
            val savedChat = repository.loadChat()
            val savedHistory = repository.loadSafety()
            withContext(Dispatchers.Main) {
                _chat.value = savedChat
                _history.value = savedHistory
            }
        }
    }

    fun completeOnboarding() {
        viewModelScope.launch { settingsStore.setOnboarded(true) }
    }

    fun saveApiKey(raw: String): Boolean {
        val key = raw.trim()
        if (key.length < 20) return false
        if (runCatching { keyStore.save(key) }.isFailure) return false
        _settings.value = _settings.value.copy(hasApiKey = true, demoMode = false)
        viewModelScope.launch { settingsStore.setDemoMode(false) }
        return true
    }

    fun removeApiKey() {
        runCatching { keyStore.clear() }
        _settings.value = _settings.value.copy(hasApiKey = false, demoMode = true)
        viewModelScope.launch { settingsStore.setDemoMode(true) }
    }

    fun setDemoMode(enabled: Boolean) {
        _settings.value = _settings.value.copy(demoMode = enabled)
        viewModelScope.launch { settingsStore.setDemoMode(enabled) }
    }

    fun setModel(model: String) {
        _settings.value = _settings.value.copy(model = model)
        viewModelScope.launch { settingsStore.setModel(model) }
    }

    fun sendChat(raw: String) {
        val text = raw.trim()
        if (text.isEmpty() || _chatLoading.value) return

        _chatError.value = null
        _chatLoading.value = true
        viewModelScope.launch {
            val userMessage = ChatMessage(role = "user", text = text)
            val userId = withContext(Dispatchers.IO) { repository.addChat(userMessage) }
            _chat.value = _chat.value + userMessage.copy(id = userId)

            val key = withContext(Dispatchers.IO) { keyStore.load() }
            val useDemo = key.isNullOrBlank() || _settings.value.demoMode

            val result: Result<Pair<String, Boolean>> = if (useDemo) {
                delay(650)
                Result.success(DemoResponses.chat(text) to true)
            } else {
                gemini.chat(key, _settings.value.model, _chat.value.dropLast(1), text)
                    .map { reply -> reply to false }
            }

            result.onSuccess { (reply, isDemo) ->
                val botMessage = ChatMessage(role = "model", text = reply, isDemo = isDemo)
                val botId = withContext(Dispatchers.IO) { repository.addChat(botMessage) }
                _chat.value = _chat.value + botMessage.copy(id = botId)
            }.onFailure { error ->
                _chatError.value = error.message ?: "Something went wrong. Please retry."
            }
            _chatLoading.value = false
        }
    }

    fun retryLastChat() {
        if (_chatLoading.value) return
        val lastUser = _chat.value.lastOrNull { it.role == "user" } ?: return
        _chatError.value = null
        viewModelScope.launch {
            withContext(Dispatchers.IO) { repository.deleteChat(lastUser.id) }
            _chat.value = _chat.value.filterNot { it.id == lastUser.id }
            sendChat(lastUser.text)
        }
    }

    fun clearChat() {
        viewModelScope.launch {
            withContext(Dispatchers.IO) { repository.clearChat() }
            _chat.value = emptyList()
            _chatError.value = null
        }
    }

    fun generateSafety(input: SafetyInput) {
        if (_safetyLoading.value) return
        _safetyInput.value = input
        _safetyPlan.value = null
        _safetyError.value = null
        _safetySaved.value = false
        _safetyLoading.value = true

        viewModelScope.launch {
            val key = withContext(Dispatchers.IO) { keyStore.load() }
            val useDemo = key.isNullOrBlank() || _settings.value.demoMode

            val result: Result<Pair<SafetyPlan, Boolean>> = if (useDemo) {
                delay(800)
                Result.success(DemoResponses.safety(input) to true)
            } else {
                gemini.safetyPlan(key, _settings.value.model, input)
                    .map { plan -> plan to false }
            }

            result.onSuccess { (plan, isDemo) ->
                _safetyPlan.value = plan
                _safetyIsDemo.value = isDemo
            }.onFailure { error ->
                _safetyError.value = error.message ?: "Could not generate a plan. Please retry."
            }
            _safetyLoading.value = false
        }
    }

    fun retrySafety() {
        _safetyInput.value?.let { generateSafety(it) }
    }

    fun saveSafety() {
        val input = _safetyInput.value ?: return
        val plan = _safetyPlan.value ?: return
        viewModelScope.launch {
            withContext(Dispatchers.IO) { repository.saveSafety(input, plan, _safetyIsDemo.value) }
            _history.value = withContext(Dispatchers.IO) { repository.loadSafety() }
            _safetySaved.value = true
        }
    }

    fun deleteSafety(id: Long) {
        viewModelScope.launch {
            withContext(Dispatchers.IO) { repository.deleteSafety(id) }
            _history.value = withContext(Dispatchers.IO) { repository.loadSafety() }
        }
    }

    fun clearAllData() {
        viewModelScope.launch {
            withContext(Dispatchers.IO) { repository.clearAll() }
            _chat.value = emptyList()
            _history.value = emptyList()
            _safetyPlan.value = null
            _safetyInput.value = null
            _chatError.value = null
            _safetyError.value = null
        }
    }
}
