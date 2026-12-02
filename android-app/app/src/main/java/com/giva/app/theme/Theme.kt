package com.giva.app.theme

import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val Pink = Color(0xFFB13B68)
private val Dark = Color(0xFF17171A)

private val GivaColors = lightColorScheme(
    primary = Pink,
    onPrimary = Color.White,
    background = Color(0xFFFFFFFF),
    surface = Color(0xFFFFFFFF),
    onBackground = Dark,
    onSurface = Dark
)

@Composable
fun GivaTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = GivaColors, typography = Typography(), content = content)
}
