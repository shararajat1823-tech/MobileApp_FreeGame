package com.miniplay.app.games.velocity

import androidx.compose.runtime.Composable
import com.miniplay.app.R
import com.miniplay.app.core.game.GameDescriptor
import com.miniplay.app.core.web.WebGameScreen
import com.miniplay.app.domain.model.GameCategory
import com.miniplay.app.domain.model.GameDifficulty
import com.miniplay.app.domain.model.GameIds
import com.miniplay.app.domain.model.GameMetadata
import com.miniplay.app.domain.model.ScoreDirection

/** Registers Velocity X with the hub. */
object VelocityDescriptor : GameDescriptor {
    override val metadata = GameMetadata(
        id = GameIds.VELOCITY,
        titleRes = R.string.velocity_title,
        descriptionRes = R.string.velocity_desc,
        howToPlayRes = R.string.velocity_how_to,
        iconEmoji = "🏍️",
        category = GameCategory.ARCADE,
        difficulties = listOf(GameDifficulty.EASY, GameDifficulty.MEDIUM, GameDifficulty.HARD),
        scoreDirection = ScoreDirection.HIGHER_IS_BETTER,
        tracksHighScore = false, // win/loss, not a numeric score
        popularity = 88,
    )

    @Composable
    override fun Screen(onExit: () -> Unit) = WebGameScreen(GameIds.VELOCITY, onExit)
}
