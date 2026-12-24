import { AndroidProjectFile } from '../../types/app';

export const CONFIG_AND_MANIFEST_FILES: AndroidProjectFile[] = [
  {
    path: 'VolumePowerPro/settings.gradle.kts',
    name: 'settings.gradle.kts',
    category: 'gradle',
    language: 'kotlin',
    description: 'Root Gradle settings declaring repositories and the :app module.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "VolumePowerPro"
include(":app")
`,
  },
  {
    path: 'VolumePowerPro/build.gradle.kts',
    name: 'build.gradle.kts',
    category: 'gradle',
    language: 'kotlin',
    description: 'Top-level build script applying Android and Kotlin Compose plugins via version catalog.',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}
`,
  },
  {
    path: 'VolumePowerPro/gradle.properties',
    name: 'gradle.properties',
    category: 'gradle',
    language: 'properties',
    description: 'Project-wide JVM memory, AndroidX, and Kotlin formatting flags.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
org.gradle.parallel=true
org.gradle.caching=true
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
  },
  {
    path: 'VolumePowerPro/gradle/libs.versions.toml',
    name: 'libs.versions.toml',
    category: 'gradle',
    language: 'toml',
    description: 'Centralized Gradle version catalog for Android 15 (SDK 35), Kotlin 2.0, Compose BOM, and DataStore.',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
navigationCompose = "2.8.5"
datastorePreferences = "1.1.1"
coroutines = "1.9.0"
junit = "4.13.2"
androidxJunit = "1.2.1"
espressoCore = "3.6.1"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-runtime-compose = { group = "androidx.lifecycle", name = "lifecycle-runtime-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigationCompose" }
androidx-datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastorePreferences" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
junit = { group = "junit", name = "junit", version.ref = "junit" }
androidx-junit = { group = "androidx.test.ext", name = "junit", version.ref = "androidxJunit" }
androidx-espresso-core = { group = "androidx.test.espresso", name = "espresso-core", version.ref = "espressoCore" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
`,
  },
  {
    path: 'VolumePowerPro/app/build.gradle.kts',
    name: 'app/build.gradle.kts',
    category: 'gradle',
    language: 'kotlin',
    description: 'App module configuration targeting API 35 with minSdk 28 (Android 9), Compose, and ProGuard release build.',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.volumepowerpro.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.volumepowerpro.app"
        minSdk = 28 // Android 9.0 (supports GLOBAL_ACTION_LOCK_SCREEN)
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            // Configure release signing via keystore.properties or Android Studio
            // Build > Generate Signed Bundle / APK.
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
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
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.androidx.datastore.preferences)
    implementation(libs.kotlinx.coroutines.android)

    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
    debugImplementation(libs.androidx.ui.tooling)
}
`,
  },
  {
    path: 'VolumePowerPro/app/proguard-rules.pro',
    name: 'proguard-rules.pro',
    category: 'gradle',
    language: 'proguard',
    description: 'R8/ProGuard keep rules protecting AccessibilityService, DeviceAdminReceiver, and BroadcastReceiver.',
    content: `# Preserve system-bound Android components declared in AndroidManifest.xml
-keep public class com.volumepowerpro.app.service.VolumeAccessibilityService { *; }
-keep public class com.volumepowerpro.app.service.PowerDeviceAdminReceiver { *; }
-keep public class com.volumepowerpro.app.service.VolumeKeepAliveService { *; }
-keep public class com.volumepowerpro.app.service.BootCompletedReceiver { *; }

# Keep DataStore preferences serializers
-keepclassmembers class * extends androidx.datastore.preferences.protobuf.GeneratedMessageLite {
    <fields>;
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    category: 'manifest',
    language: 'xml',
    description: 'Least-privilege manifest: NO INTERNET permission, only Accessibility, optional Device Admin, FGS, Boot, and WakeLock.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!--
        PRIVACY GUARANTEE:
        This application intentionally DOES NOT declare android.permission.INTERNET,
        location, contacts, camera storage, or analytics permissions.
        All preferences stay strictly on-device via Jetpack DataStore.
    -->

    <!-- Required to restore auto-start foreground helper after device reboot -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <!-- Required only when using the optional keep-alive notification on strict OEM ROMs -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />

    <!-- Required on Android 13+ (API 33) to display the optional foreground service notification -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- Required to attempt wake-up using supported PowerManager.WakeLock APIs -->
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <!-- Optional: subtle tactile confirmation when a hardware shortcut triggers -->
    <uses-permission android:name="android.permission.VIBRATE" />

    <!-- Optional: direct user to system "Ignore battery optimizations" dialog (no silent bypass) -->
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />

    <application
        android:name=".VolumePowerApp"
        android:allowBackup="false"
        android:dataExtractionRules="@null"
        android:fullBackupContent="false"
        android:icon="@drawable/ic_power_volume_logo"
        android:label="@string/app_name"
        android:roundIcon="@drawable/ic_power_volume_logo"
        android:supportsRtl="true"
        android:theme="@style/Theme.VolumePowerPro"
        tools:targetApi="35">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@style/Theme.VolumePowerPro">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Primary Hardware Volume Key Listener & Screen Lock Action Service -->
        <service
            android:name=".service.VolumeAccessibilityService"
            android:exported="false"
            android:label="@string/accessibility_service_label"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>

        <!-- Optional Fallback Screen Lock via DevicePolicyManager.lockNow() -->
        <receiver
            android:name=".service.PowerDeviceAdminReceiver"
            android:description="@string/device_admin_description"
            android:exported="true"
            android:label="@string/device_admin_label"
            android:permission="android.permission.BIND_DEVICE_ADMIN">
            <meta-data
                android:name="android.app.device_admin"
                android:resource="@xml/device_admin_policies" />
            <intent-filter>
                <action android:name="android.app.action.DEVICE_ADMIN_ENABLED" />
            </intent-filter>
        </receiver>

        <!-- Optional Keep-Alive Foreground Service for OEMs that suspend background helpers -->
        <service
            android:name=".service.VolumeKeepAliveService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Hardware volume-button accessibility helper for users with a damaged physical power button." />
        </service>

        <!-- Restores saved state & optional helper notification after reboot -->
        <receiver
            android:name=".service.BootCompletedReceiver"
            android:directBootAware="false"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>

    </application>
</manifest>
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/res/xml/accessibility_service_config.xml',
    name: 'accessibility_service_config.xml',
    category: 'resources',
    language: 'xml',
    description: 'AccessibilityService declaration enabling flagRequestFilterKeyEvents with zero screen-content scraping.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagRequestFilterKeyEvents"
    android:canRequestFilterKeyEvents="true"
    android:canRetrieveWindowContent="false"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="50"
    android:settingsActivity="com.volumepowerpro.app.MainActivity" />
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/res/xml/device_admin_policies.xml',
    name: 'device_admin_policies.xml',
    category: 'resources',
    language: 'xml',
    description: 'Declares only force-lock policy for optional Device Administrator fallback.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<device-admin>
    <uses-policies>
        <!-- Minimal policy strictly required for DevicePolicyManager.lockNow() -->
        <force-lock />
    </uses-policies>
</device-admin>
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/res/values/strings.xml',
    name: 'strings.xml',
    category: 'resources',
    language: 'xml',
    description: 'Localized UI copy and transparent permission disclosure descriptions.',
    content: `<resources>
    <string name="app_name">VOLUME POWER PRO</string>
    <string name="accessibility_service_label">VOLUME POWER PRO Key Control</string>
    <string name="accessibility_service_description">Listens solely for physical Volume Up and Volume Down key presses so you can lock or attempt to wake your screen without a working power button. Window content reading is explicitly disabled, and zero data leaves your device.</string>
    <string name="device_admin_label">VOLUME POWER PRO Screen Lock</string>
    <string name="device_admin_description">Optional fallback permission used only to call force-lock when Accessibility screen locking is unavailable. Does not wipe data or alter passwords.</string>
    <string name="keep_alive_channel_name">Hardware Button Helper</string>
    <string name="keep_alive_channel_description">Keeps volume shortcut monitoring active on devices with aggressive battery management.</string>
    <string name="keep_alive_notification_title">Volume Power Pro is active</string>
    <string name="keep_alive_notification_text">Tap to configure Volume Up/Down screen controls or disable the service.</string>
</resources>
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/res/values/themes.xml',
    name: 'themes.xml',
    category: 'resources',
    language: 'xml',
    description: 'Base Material3 no-action-bar Android window theme.',
    content: `<resources>
    <style name="Theme.VolumePowerPro" parent="android:Theme.Material.Light.NoActionBar" />
</resources>
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/res/drawable/ic_power_volume_logo.xml',
    name: 'ic_power_volume_logo.xml',
    category: 'resources',
    language: 'xml',
    description: 'Crisp vector app icon combining a power ring with dual volume control bars.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0F172A"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#00000000"
        android:pathData="M54,28V49"
        android:strokeWidth="6.5"
        android:strokeColor="#2DD4BF"
        android:strokeLineCap="round" />
    <path
        android:fillColor="#00000000"
        android:pathData="M37,38A24,24 0,1 0,71 38"
        android:strokeWidth="6.5"
        android:strokeColor="#F8FAFC"
        android:strokeLineCap="round" />
    <path
        android:fillColor="#2DD4BF"
        android:pathData="M24,42h4a2,2 0,0 1,2 2v12a2,2 0,0 1,-2 2h-4z" />
    <path
        android:fillColor="#2DD4BF"
        android:pathData="M24,62h4a2,2 0,0 1,2 2v8a2,2 0,0 1,-2 2h-4z" />
</vector>
`,
  },
  {
    path: 'VolumePowerPro/.github/workflows/build-apk.yml',
    name: 'build-apk.yml',
    category: 'gradle',
    language: 'yaml',
    description: 'GitHub Actions workflow that compiles a real, installable Debug APK on free cloud servers — no Android Studio required.',
    content: `name: Build Installable Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout source code
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Set up Android SDK (API 35)
        uses: android-actions/setup-android@v3

      - name: Set up Gradle 8.10.2
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.10.2'

      - name: Run Unit Tests & Build Debug APK
        run: gradle testDebugUnitTest assembleDebug --no-daemon

      - name: Upload Installable Debug APK
        uses: actions/upload-artifact@v4
        with:
          name: VolumePowerPro-Debug-APK
          path: app/build/outputs/apk/debug/app-debug.apk
          retention-days: 30
`,
  },
];
