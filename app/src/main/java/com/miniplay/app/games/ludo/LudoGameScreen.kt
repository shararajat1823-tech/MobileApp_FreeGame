package com.miniplay.app.games.ludo

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.miniplay.app.R
import com.miniplay.app.core.ui.components.GhostButton
import com.miniplay.app.core.ui.components.MiniPlayCard
import com.miniplay.app.core.ui.components.PrimaryButton
import com.miniplay.app.core.ui.modifier.bounceClick
import kotlinx.coroutines.flow.SharedFlow

private val GOLD = LudoColors.gold
private val INDIGO = LudoColors.indigo
private val INK = LudoColors.ink

@Composable
fun LudoGameScreen(
    state: LudoUiState,
    moveAnims: SharedFlow<LudoMoveAnim>,
    onRoll: () -> Unit,
    onTokenTap: (LudoColor, Int) -> Unit,
    onPause: () -> Unit,
    onResume: () -> Unit,
    onPlayAgain: () -> Unit,
    onMenu: () -> Unit,
    onDismissTutorial: () -> Unit,
) {
    val game = state.game ?: return
    Box(
        Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(LudoColors.bgTop, LudoColors.bgBottom))),
    ) {
        Column(Modifier.fillMaxSize().statusBarsPadding()) {
            // Top bar — light theme, white circular icon buttons.
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                CircleButton(onClick = onMenu) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = stringResource(R.string.game_back), tint = INK)
                }
                Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        "👑 " + stringResource(R.string.ludo_title),
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.Black,
                        color = INDIGO,
                    )
                }
                CircleButton(onClick = onPause, enabled = state.winner == null) {
                    Icon(Icons.Rounded.Pause, contentDescription = stringResource(R.string.game_pause), tint = INK)
                }
            }

            // Top seats: Red (left), Green (right).
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                SeatChip(state, LudoColor.RED, mirrored = false, onRoll = onRoll, modifier = Modifier.weight(1f))
                SeatChip(state, LudoColor.GREEN, mirrored = true, onRoll = onRoll, modifier = Modifier.weight(1f))
            }

            // Board inside a raised navy frame.
            Box(Modifier.fillMaxWidth().weight(1f).padding(10.dp), contentAlignment = Alignment.Center) {
                Box(
                    Modifier
                        .fillMaxWidth()
                        .widthIn(max = 460.dp)
                        .aspectRatio(1f)
                        .shadow(16.dp, RoundedCornerShape(22.dp), clip = false)
                        .clip(RoundedCornerShape(22.dp))
                        .background(Brush.verticalGradient(listOf(LudoColors.boardFrame, LudoColors.boardFrameDark)))
                        .padding(9.dp),
                ) {
                    LudoBoardView(
                        state = state,
                        moveAnims = moveAnims,
                        onTokenTap = onTokenTap,
                        modifier = Modifier.fillMaxSize().clip(RoundedCornerShape(10.dp)),
                    )
                }
            }

            // Bottom seats: Blue (left), Yellow (right).
            Row(
                Modifier.fillMaxWidth().padding(horizontal = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                SeatChip(state, LudoColor.BLUE, mirrored = false, onRoll = onRoll, modifier = Modifier.weight(1f))
                SeatChip(state, LudoColor.YELLOW, mirrored = true, onRoll = onRoll, modifier = Modifier.weight(1f))
            }

            // Status pill — the current turn and what to do.
            StatusPill(
                state = state,
                modifier = Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 12.dp, vertical = 12.dp),
            )
        }

        TutorialOverlay(visible = state.showTutorial && state.winner == null, onDismiss = onDismissTutorial)
        PauseOverlay(visible = state.paused && state.winner == null, onResume = onResume, onRestart = onPlayAgain, onMenu = onMenu)
        VictoryOverlay(state = state, onPlayAgain = onPlayAgain, onMenu = onMenu)
    }
}

@Composable
private fun CircleButton(onClick: () -> Unit, enabled: Boolean = true, content: @Composable () -> Unit) {
    Box(
        Modifier
            .size(44.dp)
            .shadow(6.dp, CircleShape, clip = false)
            .clip(CircleShape)
            .background(Color.White)
            .border(1.dp, Color(0xFFE9ECF4), CircleShape)
            .alpha(if (enabled) 1f else 0.5f)
            .then(if (enabled) Modifier.bounceClick(onClick = onClick) else Modifier),
        contentAlignment = Alignment.Center,
    ) { content() }
}

/**
 * A white pill seat chip (web ".seat"): a circular tinted portrait, the player's
 * name and four progress dots, plus that player's die. The active player's chip
 * gets an indigo ring and its die glows gold.
 */
@Composable
private fun SeatChip(
    state: LudoUiState,
    color: LudoColor,
    mirrored: Boolean,
    onRoll: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val game = state.game ?: return
    val active = color in game.players
    val isCurrent = active && color == game.currentColor && state.winner == null
    val seat = state.seats.firstOrNull { it.color == color }
    val isBot = seat?.isBot ?: false
    val home = if (active) game.tokensHome(color) else 0
    val hue = LudoColors.of(color)

    // Soft indigo ring pulse on the active chip.
    val infinite = rememberInfiniteTransition(label = "seat")
    val ringAlpha by infinite.animateFloat(
        0.10f, 0.28f,
        infiniteRepeatable(tween(1800, easing = LinearEasing), RepeatMode.Reverse),
        label = "ring",
    )

    val portrait: @Composable () -> Unit = {
        Box(
            Modifier
                .size(38.dp)
                .clip(CircleShape)
                .background(LudoColors.light(color))
                .border(2.5.dp, if (isCurrent) INDIGO else hue, CircleShape),
            contentAlignment = Alignment.Center,
        ) {
            Text(if (isBot) "🤖" else "👤", style = MaterialTheme.typography.titleMedium)
        }
    }
    val info: @Composable () -> Unit = {
        Column(horizontalAlignment = if (mirrored) Alignment.End else Alignment.Start) {
            Text(
                stringResource(colorNameRes(color)),
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                color = INK,
                maxLines = 1,
            )
            Row(
                horizontalArrangement = Arrangement.spacedBy(3.dp),
                modifier = Modifier.padding(top = 3.dp),
            ) {
                repeat(4) { i ->
                    Box(
                        Modifier
                            .size(8.dp)
                            .clip(CircleShape)
                            .background(if (i < home) hue else Color.Transparent)
                            .border(1.5.dp, hue, CircleShape),
                    )
                }
            }
        }
    }
    val die: @Composable () -> Unit = {
        if (active) {
            PanelDice(
                face = if (isCurrent) state.diceFace else 1,
                rolling = isCurrent && state.diceRolling,
                active = isCurrent,
                enabled = isCurrent && state.canRoll,
                onRoll = onRoll,
            )
        }
    }

    Row(
        modifier
            .height(60.dp)
            .alpha(if (active) 1f else 0.5f)
            .shadow(6.dp, RoundedCornerShape(22.dp), clip = false)
            .clip(RoundedCornerShape(22.dp))
            .background(Color.White)
            .then(
                if (isCurrent) Modifier.border(2.5.dp, INDIGO.copy(alpha = 0.35f + ringAlpha), RoundedCornerShape(22.dp))
                else Modifier.border(1.dp, Color(0xFFE9ECF4), RoundedCornerShape(22.dp)),
            )
            .padding(horizontal = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        if (mirrored) {
            die()
            Spacer(Modifier.weight(1f))
            info()
            portrait()
        } else {
            portrait()
            info()
            Spacer(Modifier.weight(1f))
            die()
        }
    }
}

/**
 * A per-seat die. The current player's die glows gold (web ".die:enabled") and
 * tumbles while rolling; idle players' dice rest dimmed at 1.
 */
@Composable
private fun PanelDice(
    face: Int,
    rolling: Boolean,
    active: Boolean,
    enabled: Boolean,
    onRoll: () -> Unit,
) {
    val infinite = rememberInfiniteTransition(label = "dice")
    val spin by infinite.animateFloat(
        0f, 360f,
        infiniteRepeatable(tween(420, easing = LinearEasing), RepeatMode.Restart),
        label = "spin",
    )
    val tilt by infinite.animateFloat(
        -16f, 16f,
        infiniteRepeatable(tween(150, easing = LinearEasing), RepeatMode.Reverse),
        label = "tilt",
    )
    // Breathing glow invites the current human to tap their die.
    val glow by infinite.animateFloat(
        1f, 1.1f,
        infiniteRepeatable(tween(900, easing = LinearEasing), RepeatMode.Reverse),
        label = "glow",
    )
    val pop by animateFloatAsState(
        if (rolling) 1.16f else 1f,
        spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessMedium),
        label = "pop",
    )
    Box(
        Modifier
            .size(50.dp)
            .then(if (enabled) Modifier.bounceClick(onClick = onRoll) else Modifier),
        contentAlignment = Alignment.Center,
    ) {
        // Gold glow plate behind the enabled die.
        if (enabled) {
            Box(
                Modifier
                    .size(44.dp)
                    .graphicsLayer { scaleX = glow; scaleY = glow }
                    .clip(RoundedCornerShape(13.dp))
                    .background(Color(0xFFFFF1BC))
                    .border(2.dp, GOLD, RoundedCornerShape(13.dp)),
            )
        }
        Box(
            Modifier
                .graphicsLayer {
                    if (rolling) {
                        rotationZ = spin
                        rotationX = tilt
                    }
                    scaleX = pop
                    scaleY = pop
                    cameraDistance = 16f * density
                }
                .alpha(if (active) 1f else 0.5f),
            contentAlignment = Alignment.Center,
        ) {
            DieFace(face, Modifier.size(34.dp))
        }
    }
}

/** The white status pill: a coloured dot, the turn text and a small hint. */
@Composable
private fun StatusPill(state: LudoUiState, modifier: Modifier = Modifier) {
    val game = state.game ?: return
    val hue = LudoColors.of(game.currentColor)
    Row(
        modifier
            .shadow(6.dp, RoundedCornerShape(22.dp), clip = false)
            .clip(RoundedCornerShape(22.dp))
            .background(Color.White)
            .padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center,
    ) {
        Box(
            Modifier
                .size(11.dp)
                .clip(CircleShape)
                .background(hue)
                .border(3.dp, hue.copy(alpha = 0.25f), CircleShape),
        )
        Spacer(Modifier.size(10.dp))
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                turnPrompt(state),
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                color = INK,
                textAlign = TextAlign.Center,
            )
            val hint = turnHint(state)
            if (hint.isNotEmpty()) {
                Text(
                    hint,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = LudoColors.inkMuted,
                    textAlign = TextAlign.Center,
                )
            }
        }
    }
}

@Composable
private fun turnPrompt(state: LudoUiState): String {
    val game = state.game ?: return ""
    val name = stringResource(colorNameRes(game.currentColor))
    return when {
        state.winner != null -> ""
        state.animating -> stringResource(R.string.ludo_moving)
        game.phase == LudoPhase.AWAIT_ROLL && state.isCurrentHuman -> stringResource(R.string.ludo_your_turn, name)
        game.phase == LudoPhase.AWAIT_ROLL -> stringResource(R.string.ludo_rolling)
        game.phase == LudoPhase.AWAIT_MOVE && state.isCurrentHuman -> stringResource(R.string.ludo_tap_piece)
        game.phase == LudoPhase.AWAIT_MOVE -> stringResource(R.string.ludo_thinking)
        else -> ""
    }
}

/** A short secondary instruction under the turn text, like the web status hint. */
@Composable
private fun turnHint(state: LudoUiState): String {
    val game = state.game ?: return ""
    return when {
        state.winner != null || state.animating -> ""
        game.phase == LudoPhase.AWAIT_ROLL && state.isCurrentHuman -> stringResource(R.string.ludo_roll_dice)
        game.phase == LudoPhase.AWAIT_MOVE && state.isCurrentHuman -> stringResource(R.string.ludo_tap_piece)
        else -> ""
    }
}

private fun colorNameRes(color: LudoColor): Int = when (color) {
    LudoColor.RED -> R.string.ludo_color_red
    LudoColor.GREEN -> R.string.ludo_color_green
    LudoColor.YELLOW -> R.string.ludo_color_yellow
    LudoColor.BLUE -> R.string.ludo_color_blue
}

/** A 3D-looking die face: beveled ivory cube with raised, shaded pips. */
@Composable
private fun DieFace(face: Int, modifier: Modifier) {
    Canvas(modifier) {
        val s = size.minDimension
        val m = s * 0.06f
        val faceW = s - m * 2
        val corner = CornerRadius(s * 0.2f)
        // Drop shadow.
        drawRoundRect(Color(0x55000000), topLeft = Offset(m + s * 0.03f, m + s * 0.05f), size = Size(faceW, faceW), cornerRadius = corner)
        // Ivory face with a top-light gradient.
        drawRoundRect(
            Brush.verticalGradient(listOf(Color(0xFFFFFFFF), Color(0xFFDFE0E6)), startY = m, endY = m + faceW),
            topLeft = Offset(m, m), size = Size(faceW, faceW), cornerRadius = corner,
        )
        // Top-left highlight bevel.
        drawRoundRect(Color(0x55FFFFFF), topLeft = Offset(m, m), size = Size(faceW, faceW), cornerRadius = corner, style = Stroke(width = s * 0.05f))

        val third = faceW / 3f
        val lo = m + third * 0.5f
        val mid = m + third * 1.5f
        val hi = m + third * 2.5f
        val r = faceW * 0.1f
        fun pip(cx: Float, cy: Float) {
            drawCircle(Color(0x44000000), r * 1.05f, Offset(cx + r * 0.1f, cy + r * 0.18f)) // recess shadow
            drawCircle(Color(0xFF2B2B2B), r, Offset(cx, cy))
            drawCircle(Color(0x66FFFFFF), r * 0.34f, Offset(cx - r * 0.3f, cy - r * 0.3f)) // highlight
        }
        when (face) {
            1 -> pip(mid, mid)
            2 -> { pip(lo, lo); pip(hi, hi) }
            3 -> { pip(lo, lo); pip(mid, mid); pip(hi, hi) }
            4 -> { pip(lo, lo); pip(hi, lo); pip(lo, hi); pip(hi, hi) }
            5 -> { pip(lo, lo); pip(hi, lo); pip(mid, mid); pip(lo, hi); pip(hi, hi) }
            else -> { pip(lo, lo); pip(hi, lo); pip(lo, mid); pip(hi, mid); pip(lo, hi); pip(hi, hi) }
        }
    }
}

@Composable
private fun TutorialOverlay(visible: Boolean, onDismiss: () -> Unit) {
    AnimatedVisibility(visible = visible, enter = fadeIn(), exit = fadeOut()) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
            MiniPlayCard(modifier = Modifier.padding(20.dp).widthIn(max = 420.dp), contentPadding = 18.dp) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("🎲 " + stringResource(R.string.ludo_tutorial_title), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                    Text(stringResource(R.string.ludo_tutorial_body), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    PrimaryButton(stringResource(R.string.ludo_got_it), onClick = onDismiss, modifier = Modifier.fillMaxWidth())
                }
            }
        }
    }
}

@Composable
private fun PauseOverlay(visible: Boolean, onResume: () -> Unit, onRestart: () -> Unit, onMenu: () -> Unit) {
    AnimatedVisibility(visible = visible, enter = fadeIn(), exit = fadeOut()) {
        Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.55f)), contentAlignment = Alignment.Center) {
            MiniPlayCard(modifier = Modifier.padding(28.dp).widthIn(max = 360.dp), contentPadding = 24.dp) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("⏸️", style = MaterialTheme.typography.displayMedium)
                    Text(stringResource(R.string.ludo_paused), style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    PrimaryButton(stringResource(R.string.ludo_resume), onClick = onResume, modifier = Modifier.fillMaxWidth())
                    GhostButton(stringResource(R.string.ludo_restart), onClick = onRestart, modifier = Modifier.fillMaxWidth())
                    GhostButton(stringResource(R.string.ludo_menu), onClick = onMenu, modifier = Modifier.fillMaxWidth())
                }
            }
        }
    }
}

@Composable
private fun VictoryOverlay(state: LudoUiState, onPlayAgain: () -> Unit, onMenu: () -> Unit) {
    val winner = state.winner
    AnimatedVisibility(visible = winner != null, enter = fadeIn(), exit = fadeOut()) {
        Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.6f)), contentAlignment = Alignment.Center) {
            AnimatedVisibility(true, enter = scaleIn(spring(dampingRatio = Spring.DampingRatioMediumBouncy), initialScale = 0.8f) + fadeIn()) {
                MiniPlayCard(modifier = Modifier.padding(28.dp).widthIn(max = 360.dp), contentPadding = 24.dp) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("🏆", style = MaterialTheme.typography.displayLarge)
                        if (winner != null) {
                            Box(Modifier.size(28.dp).clip(CircleShape).background(LudoColors.of(winner)))
                            Text(
                                stringResource(R.string.ludo_winner, stringResource(colorNameRes(winner))),
                                style = MaterialTheme.typography.headlineSmall,
                                fontWeight = FontWeight.Bold,
                                textAlign = TextAlign.Center,
                            )
                        }
                        Spacer(Modifier.size(4.dp))
                        PrimaryButton(stringResource(R.string.ludo_play_again), onClick = onPlayAgain, modifier = Modifier.fillMaxWidth())
                        GhostButton(stringResource(R.string.ludo_menu), onClick = onMenu, modifier = Modifier.fillMaxWidth())
                    }
                }
            }
        }
    }
}
