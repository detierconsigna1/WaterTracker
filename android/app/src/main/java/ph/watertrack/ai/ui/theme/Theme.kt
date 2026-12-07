package ph.watertrack.ai.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = WaterPrimary,
    onPrimary = Color.White,
    primaryContainer = WaterMint,
    onPrimaryContainer = WaterPrimaryDark,
    secondary = WaterCyan,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFD0F4FA),
    onSecondaryContainer = Color(0xFF00363F),
    tertiary = WaterTertiary,
    onTertiary = Color.White,
    tertiaryContainer = WaterTertiaryContainer,
    onTertiaryContainer = Color(0xFF002022),
    background = WaterSurface,
    onBackground = WaterInk,
    surface = Color.White,
    onSurface = WaterInk,
    surfaceVariant = WaterSurfaceVariant,
    onSurfaceVariant = WaterMuted,
    outline = Color(0xFF6F8B99),
    outlineVariant = Color(0xFFC3D6E0),
    error = WaterError,
    onError = Color.White,
    errorContainer = WaterErrorContainer,
    onErrorContainer = Color(0xFF410E0B),
)

private val DarkColors = darkColorScheme(
    primary = WaterDarkPrimary,
    onPrimary = Color(0xFF003544),
    primaryContainer = WaterPrimaryDark,
    onPrimaryContainer = WaterMint,
    secondary = Color(0xFF4DD0E1),
    onSecondary = Color(0xFF00363F),
    secondaryContainer = Color(0xFF004F5A),
    onSecondaryContainer = Color(0xFFD0F4FA),
    tertiary = Color(0xFF80D4D8),
    onTertiary = Color(0xFF00373A),
    tertiaryContainer = Color(0xFF004F53),
    onTertiaryContainer = Color(0xFF9CF1F5),
    background = WaterDarkBackground,
    onBackground = WaterDarkInk,
    surface = WaterDarkSurface,
    onSurface = WaterDarkInk,
    surfaceVariant = WaterDarkSurfaceVariant,
    onSurfaceVariant = WaterDarkMuted,
    outline = Color(0xFF8AA4B0),
    outlineVariant = Color(0xFF2C4855),
    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005),
    errorContainer = Color(0xFF93000A),
    onErrorContainer = Color(0xFFFFDAD6),
)

@Composable
fun WaterTrackTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = WaterTypography,
        content = content,
    )
}
