package com.miniplay.app.games.snakesandladders

import androidx.compose.runtime.Composable
import com.miniplay.app.R
import com.miniplay.app.core.game.GameDescriptor
import com.miniplay.app.core.web.WebGameScreen
import com.miniplay.app.domain.model.GameCategory
import com.miniplay.app.domain.model.GameDifficulty
import com.miniplay.app.domain.model.GameIds
import com.miniplay.app.domain.model.GameMetadata
import com.miniplay.app.domain.model.ScoreDirection

object SnakesAndLaddersDescriptor : GameDescriptor {
    override val metadata = GameMetadata(
        id = GameIds.SNAKES_AND_LADDERS,
        titleRes = R.string.snakes_ladders_title,
        descriptionRes = R.string.snakes_ladders_desc,
        howToPlayRes = R.string.snakes_ladders_rules,
        iconEmoji = "🪜",
        category = GameCategory.STRATEGY,
        difficulties = listOf(GameDifficulty.MEDIUM),
        scoreDirection = ScoreDirection.HIGHER_IS_BETTER,
        tracksHighScore = false,
        popularity = 85,
    )

    @Composable
    override fun Screen(onExit: () -> Unit) = WebGameScreen(GameIds.SNAKES_AND_LADDERS, onExit)
}
