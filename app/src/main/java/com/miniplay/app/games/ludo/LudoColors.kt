package com.miniplay.app.games.ludo

import androidx.compose.ui.graphics.Color

/**
 * Ludo palette, matched to the standalone web GameWePlay Ludo: a light indigo/gold
 * theme with the web's four player hues and a raised navy board frame.
 */
object LudoColors {
    // Player hues, taken from the web build (main shades).
    val red = Color(0xFFE74A6C)
    val green = Color(0xFF23B26D)
    val yellow = Color(0xFFF5B921)
    val blue = Color(0xFF2F6FE4)

    // --- Web theme accents ---
    /** Indigo accent — active seats, pressed choices, focus rings. */
    val indigo = Color(0xFF4F46E5)
    /** Gold — the roll die's glow and primary action buttons. */
    val gold = Color(0xFFF7C948)
    /** Near-black ink for text and icons on the light theme. */
    val ink = Color(0xFF1B2036)
    /** Muted ink for secondary text. */
    val inkMuted = Color(0xFF555C75)

    val boardLine = Color(0xFFB8BDC7)
    val cellLight = Color(0xFFFFFFFF)
    /** Light board backdrop behind the cells (shows at the rounded corners). */
    val boardBackdrop = Color(0xFFF7F8FD)
    /** Raised wooden board frame (deep navy), like the web's .frame. */
    val boardFrame = Color(0xFF283859)
    val boardFrameDark = Color(0xFF131D39)

    /** Light screen background gradient (white → faint lilac). */
    val bgTop = Color(0xFFFFFFFF)
    val bgBottom = Color(0xFFF5F6FC)

    fun of(color: LudoColor): Color = when (color) {
        LudoColor.RED -> red
        LudoColor.GREEN -> green
        LudoColor.YELLOW -> yellow
        LudoColor.BLUE -> blue
    }

    /** A soft tint of the player colour for yard pockets and start cells. */
    fun tint(color: LudoColor): Color = of(color).copy(alpha = 0.18f)

    /** A very light wash of the hue — used for seat portraits (web color-mix 24%). */
    fun light(color: LudoColor): Color = when (color) {
        LudoColor.RED -> Color(0xFFFBDFE5)
        LudoColor.GREEN -> Color(0xFFD9F0E4)
        LudoColor.YELLOW -> Color(0xFFFCF0D2)
        LudoColor.BLUE -> Color(0xFFDCE7FA)
    }

    fun dark(color: LudoColor): Color = when (color) {
        LudoColor.RED -> Color(0xFFB52851)
        LudoColor.GREEN -> Color(0xFF11744A)
        LudoColor.YELLOW -> Color(0xFFC4870A)
        LudoColor.BLUE -> Color(0xFF1948A7)
    }
}
