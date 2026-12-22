package com.miniplay.app.games.arrowescape

import androidx.compose.runtime.Composable
import com.miniplay.app.R
import com.miniplay.app.core.game.GameDescriptor
import com.miniplay.app.core.web.WebGameScreen
import com.miniplay.app.domain.model.GameCategory
import com.miniplay.app.domain.model.GameDifficulty
import com.miniplay.app.domain.model.GameIds
import com.miniplay.app.domain.model.GameMetadata
import com.miniplay.app.domain.model.ScoreDirection

object ArrowEscapeDescriptor : GameDescriptor {
    override val metadata = GameMetadata(
        id = GameIds.ARROW_ESCAPE,
        titleRes = R.string.arrow_escape_title,
        descriptionRes = R.string.arrow_escape_desc,
        howToPlayRes = R.string.arrow_escape_rules,
        iconEmoji = "↗️",
        category = GameCategory.PUZZLE,
        difficulties = listOf(GameDifficulty.MEDIUM),
        scoreDirection = ScoreDirection.HIGHER_IS_BETTER,
    )

    @Composable
    override fun Screen(onExit: () -> Unit) = WebGameScreen(GameIds.ARROW_ESCAPE, onExit)
}
