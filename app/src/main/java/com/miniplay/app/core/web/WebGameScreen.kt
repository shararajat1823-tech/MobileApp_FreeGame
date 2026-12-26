package com.miniplay.app.core.web

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.graphics.Color as AndroidColor
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.miniplay.app.di.LocalAppContainer
import com.miniplay.app.domain.model.GameDifficulty
import com.miniplay.app.domain.model.GameIds
import com.miniplay.app.domain.model.GameResult
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.io.ByteArrayInputStream

/** Same background as the website, so there is no flash while the page loads. */
private val PageBackground = Color(0xFF101024)

/** Index in the web `games` array → the app's game id. */
private val WebGameIds = listOf(
    GameIds.LUDO,
    GameIds.SNAKE,
    GameIds.GAME_2048,
    GameIds.MEMORY_MATCH,
    GameIds.BRICK_BREAKER,
    GameIds.TIC_TAC_TOE,
    GameIds.MINESWEEPER,
    GameIds.REACTION,
    GameIds.NUMBER_PUZZLE,
    GameIds.TAP_CHALLENGE,
    GameIds.SNAKES_AND_LADDERS,
    GameIds.ARROW_ESCAPE,
    GameIds.CHESS,
    GameIds.VELOCITY,
)

/**
 * Runs one of the website's games (web/index.html, bundled into the APK's assets at build
 * time) full screen, offline. This is what keeps every game in the app looking and playing
 * exactly like gameweplay.com.
 *
 * The page talks back through `window.MiniPlayApp`: `exit()` when the player goes home,
 * `share(text)` for the share sheet, and `result(json)` when a game ends, which is recorded
 * as a [GameResult] so stats and achievements keep working.
 *
 * @param slug the game's address on the website, e.g. "minesweeper" for gameweplay.com/#minesweeper.
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun WebGameScreen(slug: String, onExit: () -> Unit) {
    val context = LocalContext.current
    val container = LocalAppContainer.current
    val currentOnExit by rememberUpdatedState(onExit)
    val startedAt = remember { System.currentTimeMillis() }

    val webView = remember {
        WebView(context).apply {
            setBackgroundColor(AndroidColor.parseColor("#101024"))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            settings.setSupportZoom(false)
            settings.builtInZoomControls = false
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = WebView.OVER_SCROLL_NEVER
            webViewClient = object : WebViewClient() {
                // The app is offline: only the bundled files may load (this drops analytics).
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                    val url = request.url.toString()
                    return if (url.startsWith("file:///android_asset/") || url.startsWith("data:")) null
                    else WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                }

                // Links never navigate away from the game.
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                    !request.url.toString().startsWith("file:///android_asset/")
            }
            addJavascriptInterface(
                object {
                    @JavascriptInterface
                    fun exit() {
                        post { currentOnExit() }
                    }

                    @JavascriptInterface
                    fun share(text: String) {
                        post { shareText(context, text) }
                    }

                    @JavascriptInterface
                    fun result(json: String) {
                        val result = parseResult(json, System.currentTimeMillis() - startedAt) ?: return
                        container.applicationScope.launch { container.recordGameResult(result) }
                    }
                },
                "MiniPlayApp",
            )
            loadUrl("file:///android_asset/web/index.html#$slug")
        }
    }

    BackHandler { currentOnExit() }

    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner, webView) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_PAUSE -> webView.onPause()
                Lifecycle.Event.ON_RESUME -> webView.onResume()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            webView.stopLoading()
            webView.removeJavascriptInterface("MiniPlayApp")
            webView.destroy()
        }
    }

    Box(
        Modifier
            .fillMaxSize()
            .background(PageBackground)
            .windowInsetsPadding(WindowInsets.safeDrawing),
    ) {
        AndroidView(factory = { webView }, modifier = Modifier.fillMaxSize())
    }
}

private fun shareText(context: Context, text: String) {
    val send = Intent(Intent.ACTION_SEND).apply {
        type = "text/plain"
        putExtra(Intent.EXTRA_TEXT, text)
    }
    val chooser = Intent.createChooser(send, null).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    runCatching { context.startActivity(chooser) }
}

/** Reads what a web game reports when it ends; returns null for anything unexpected. */
private fun parseResult(json: String, fallbackMillis: Long): GameResult? = runCatching {
    val o = JSONObject(json)
    val gameId = WebGameIds.getOrNull(o.optInt("game", -1)) ?: return null
    val difficulty = when (o.optInt("diff", 1)) {
        0 -> GameDifficulty.EASY
        2 -> GameDifficulty.HARD
        else -> GameDifficulty.MEDIUM
    }
    val won = if (o.has("won") && !o.isNull("won")) o.optBoolean("won") else null
    val millis = o.optDouble("ms", Double.NaN)
    GameResult(
        gameId = gameId,
        score = o.optDouble("score", 0.0).toLong().coerceAtLeast(0),
        won = won,
        difficulty = difficulty,
        durationMillis = if (millis.isNaN()) fallbackMillis else millis.toLong(),
        completed = true,
    )
}.getOrNull()
