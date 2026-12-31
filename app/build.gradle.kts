import java.io.FileOutputStream
import java.util.Base64

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.ksp)
}

// CI builds the `test` branch with -Pminiplay.channel=test. That APK is "GameWePlay TEST"
// (com.miniplay.app.test), so it installs next to the live app instead of replacing it.
val testChannel = providers.gradleProperty("miniplay.channel").orNull == "test"

// CI signs every published APK with the fixed GameWePlay key, so a new build installs over the
// old one and players keep their progress. .github/workflows/android.yml unlocks the key
// (app/signing/) and passes it in here. Builds without it, like local ones, use the usual debug key.
val signingKeystore = providers.environmentVariable("GWP_KEYSTORE").orNull?.takeIf { it.isNotBlank() }
val signingPassword = providers.environmentVariable("GWP_SIGNING_PASSWORD").orNull?.takeIf { it.isNotBlank() }

android {
    namespace = "com.miniplay.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.miniplay.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables.useSupportLibrary = true
    }

    signingConfigs {
        val keystore = signingKeystore
        val password = signingPassword
        if (keystore != null && password != null) {
            getByName("debug") {
                storeFile = file(keystore)
                storeType = "pkcs12"
                storePassword = password
                keyAlias = "gameweplay"
                keyPassword = password
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = if (testChannel) ".test" else ".debug"
            if (testChannel) versionNameSuffix = "-test"
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            // Same signing as debug (the GameWePlay key on CI), so `assembleRelease` is installable.
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
        freeCompilerArgs += listOf(
            "-opt-in=kotlin.RequiresOptIn",
        )
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }

    if (testChannel) {
        // Renames the test APK to "GameWePlay TEST" (overrides app_name).
        sourceSets.getByName("debug").res.srcDir("channels/test/res")
    }

    testOptions {
        unitTests {
            isIncludeAndroidResources = true
            isReturnDefaultValues = true
        }
    }
}

// The games in the app are the website's games: web/index.html (and the files it loads)
// is copied into the APK's assets on every build, so the app always matches gameweplay.com.
abstract class CopyWebGames : DefaultTask() {
    @get:InputFiles
    @get:PathSensitive(PathSensitivity.NAME_ONLY)
    abstract val webFiles: ConfigurableFileCollection

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @TaskAction
    fun copy() {
        val out = outputDir.get().asFile.resolve("web")
        out.deleteRecursively()
        out.mkdirs()
        webFiles.files.forEach { it.copyTo(out.resolve(it.name), overwrite = true) }
        // file:///android_asset has an opaque origin. Embed Velocity X WebGL
        // textures in its existing on-demand pack so canvases stay readable
        // without enabling file access in the WebView.
        val images = webFiles.files.filter {
            it.name == "vx-forest.webp" || it.name == "vx-horizon.webp" || (it.name.startsWith("vx-quay-") && it.extension == "webp")
        }.sortedBy { it.name }
        FileOutputStream(out.resolve("vx-quay-light.js"), true).bufferedWriter().use { writer ->
            if (out.resolve("vx-vela.js").isFile) writer.write("\n;window.vxQuayData.velaTest = true;\n")
            writer.write("\n;window.vxQuayData.images = {\n")
            images.forEach { image ->
                val data = Base64.getEncoder().encodeToString(image.readBytes())
                writer.write("'${image.name}':'data:image/webp;base64,$data',\n")
            }
            writer.write("};\n")
        }
    }
}

val copyWebGames = tasks.register<CopyWebGames>("copyWebGames") {
    if (testChannel) webFiles.from(rootProject.file("web/vx-vela.js"))
    webFiles.from(
        rootProject.file("web/index.html"),
        rootProject.file("web/arcade.js"),
        rootProject.file("web/arcade.css"),
        rootProject.file("web/banner.webp"),
        rootProject.file("web/banner-snakes.webp"),
        rootProject.file("web/banner-arrows.webp"),
        rootProject.file("web/covers.webp"),
        rootProject.file("web/friends-gallery.webp"),
        rootProject.file("web/chess-rules.js"),
        rootProject.file("web/three-160.min.js"),
        rootProject.file("web/velocity-glb.js"),
        rootProject.file("web/vx-stands.js"),
        rootProject.file("web/vx-horizon.webp"),
        rootProject.file("web/vx-forest.webp"),
        rootProject.file("web/vx-quay-credits.txt"),
        rootProject.file("web/vx-quay-desert.js"),
        rootProject.file("web/vx-quay-night.js"),
        rootProject.file("web/vx-quay-rain.js"),
        rootProject.file("web/vx-quay-snow.js"),
        rootProject.file("web/vx-quay-district.js"),
        rootProject.file("web/vx-quay-drive.js"),
        rootProject.file("web/vx-quay-frame.js"),
        rootProject.file("web/vx-quay-light.js"),
        rootProject.file("web/vx-quay-sky.webp"),
        rootProject.file("web/vx-quay-loaders.js"),
        rootProject.file("web/vx-quay-suit.js"),
        rootProject.file("web/vx-quay-tarmac-arm.webp"),
        rootProject.file("web/vx-quay-tarmac-base.webp"),
        rootProject.file("web/vx-quay-tarmac-normal.webp"),
        rootProject.file("web/vx-quay-wall-arm.webp"),
        rootProject.file("web/vx-quay-wall-base.webp"),
        rootProject.file("web/vx-quay-wall-normal.webp"),
        rootProject.file("web/velocity.webp"),
        rootProject.file("web/chess-cover.webp"),
        rootProject.file("web/chess-pieces.webp"),
        rootProject.file("web/chess-players.webp"),
        rootProject.file("web/chess-avatars.webp"),
        rootProject.file("web/chess-aurora.webp"),
        rootProject.file("web/chess-knights.webp"),
        rootProject.file("web/chess-stats.webp"),
        rootProject.file("web/chess-hall.webp"),
        rootProject.file("web/chess-crown.webp"),
        rootProject.file("web/nunito-latin.woff2"),
        rootProject.file("web/nunito-latin-800.woff2"),
        rootProject.file("web/nunito-latin-900.woff2"),
        rootProject.file("web/nunito-OFL.txt"),
        rootProject.file("web/ludo-dice.wav"),
        rootProject.file("web/ninja.png"),
        rootProject.file("web/climb-setup.webp"),
        rootProject.file("web/climb-snakes.webp"),
        rootProject.file("web/climb-podium.webp"),
    )
}

androidComponents {
    onVariants { variant ->
        variant.sources.assets?.addGeneratedSourceDirectory(copyWebGames, CopyWebGames::outputDir)
    }
}

// Room: write the generated schema out so migrations can be reviewed in code review.
ksp {
    arg("room.schemaLocation", "$projectDir/schemas")
    arg("room.incremental", "true")
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.splashscreen)

    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.lifecycle.runtime.compose)

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material.icons.extended)
    debugImplementation(libs.androidx.compose.ui.tooling)

    implementation(libs.androidx.navigation.compose)
    implementation(libs.kotlinx.coroutines.android)

    implementation(libs.androidx.room.runtime)
    implementation(libs.androidx.room.ktx)
    ksp(libs.androidx.room.compiler)

    implementation(libs.androidx.datastore.preferences)

    testImplementation(libs.junit)
    testImplementation(kotlin("test"))
    testImplementation(libs.kotlinx.coroutines.test)
    testImplementation(libs.turbine)

    androidTestImplementation(libs.androidx.test.junit)
    androidTestImplementation(libs.androidx.test.espresso.core)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
    androidTestImplementation(libs.androidx.room.testing)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
}
