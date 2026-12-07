package ph.watertrack.ai

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.lifecycle.viewmodel.compose.viewModel
import ph.watertrack.ai.ui.WaterTrackApp
import ph.watertrack.ai.ui.theme.WaterTrackTheme
import ph.watertrack.ai.vm.AppViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            WaterTrackTheme {
                val viewModel: AppViewModel = viewModel()
                WaterTrackApp(viewModel)
            }
        }
    }
}
