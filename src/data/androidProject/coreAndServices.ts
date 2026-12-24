import { AndroidProjectFile } from '../../types/app';

export const CORE_AND_SERVICE_FILES: AndroidProjectFile[] = [
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/VolumePowerApp.kt',
    name: 'VolumePowerApp.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Application entry point providing singleton local DataStore repository.',
    content: `package com.volumepowerpro.app

import android.app.Application
import com.volumepowerpro.app.data.SettingsRepository

class VolumePowerApp : Application() {
    lateinit var settingsRepository: SettingsRepository
        private set

    override fun onCreate() {
        super.onCreate()
        settingsRepository = SettingsRepository(this)
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/data/AppSettings.kt',
    name: 'AppSettings.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Immutable configuration models and enums persisted locally in Preferences DataStore.',
    content: `package com.volumepowerpro.app.data

enum class VolumeAction(val label: String) {
    NONE("Do nothing (system default)"),
    WAKE_SCREEN("Wake screen (supported APIs)"),
    LOCK_SCREEN("Lock screen"),
    TOGGLE_SCREEN("Toggle screen ON / OFF"),
    MEDIA_VOLUME("Keep normal media volume"),
    FLASHLIGHT_HINT("Toggle torch shortcut")
}

enum class LockMethod(val label: String) {
    ACCESSIBILITY_GLOBAL("Accessibility Global Lock (Recommended)"),
    DEVICE_ADMIN("Device Administrator Lock")
}

data class AppSettings(
    val masterEnabled: Boolean = true,
    val screenOnWakeEnabled: Boolean = true,
    val screenOffLockEnabled: Boolean = true,
    val volumeUpAction: VolumeAction = VolumeAction.WAKE_SCREEN,
    val volumeDownAction: VolumeAction = VolumeAction.LOCK_SCREEN,
    val volumeUpDoublePressEnabled: Boolean = true,
    val volumeUpDoublePressAction: VolumeAction = VolumeAction.WAKE_SCREEN,
    val volumeDownDoublePressEnabled: Boolean = false,
    val volumeDownDoublePressAction: VolumeAction = VolumeAction.LOCK_SCREEN,
    val combinedChordEnabled: Boolean = true,
    val combinedChordAction: VolumeAction = VolumeAction.TOGGLE_SCREEN,
    val doublePressWindowMs: Long = 320L,
    val chordWindowMs: Long = 180L,
    val autoStartOnBoot: Boolean = true,
    val preferredLockMethod: LockMethod = LockMethod.ACCESSIBILITY_GLOBAL,
    val preserveMediaVolumeOnMusic: Boolean = true,
    val hapticFeedbackEnabled: Boolean = true
)

data class ServiceRuntimeStatus(
    val lastEventSummary: String = "No hardware key events received yet.",
    val lastError: String? = null
)
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/data/SettingsRepository.kt',
    name: 'SettingsRepository.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Jetpack Preferences DataStore wrapper with safe fallback on corrupted preference reads.',
    content: `package com.volumepowerpro.app.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.emptyPreferences
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import java.io.IOException

private val Context.volumePowerDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "volume_power_pro_settings"
)

class SettingsRepository(private val context: Context) {

    private object Keys {
        val MASTER_ENABLED = booleanPreferencesKey("master_enabled")
        val SCREEN_ON_WAKE = booleanPreferencesKey("screen_on_wake")
        val SCREEN_OFF_LOCK = booleanPreferencesKey("screen_off_lock")
        val VOLUME_UP_ACTION = stringPreferencesKey("volume_up_action")
        val VOLUME_DOWN_ACTION = stringPreferencesKey("volume_down_action")
        val VOL_UP_DOUBLE_ENABLED = booleanPreferencesKey("vol_up_double_enabled")
        val VOL_UP_DOUBLE_ACTION = stringPreferencesKey("vol_up_double_action")
        val VOL_DOWN_DOUBLE_ENABLED = booleanPreferencesKey("vol_down_double_enabled")
        val VOL_DOWN_DOUBLE_ACTION = stringPreferencesKey("vol_down_double_action")
        val COMBINED_CHORD_ENABLED = booleanPreferencesKey("combined_chord_enabled")
        val COMBINED_CHORD_ACTION = stringPreferencesKey("combined_chord_action")
        val DOUBLE_PRESS_WINDOW_MS = longPreferencesKey("double_press_window_ms")
        val CHORD_WINDOW_MS = longPreferencesKey("chord_window_ms")
        val AUTO_START_ON_BOOT = booleanPreferencesKey("auto_start_on_boot")
        val PREFERRED_LOCK_METHOD = stringPreferencesKey("preferred_lock_method")
        val PRESERVE_MEDIA_VOLUME = booleanPreferencesKey("preserve_media_volume")
        val HAPTIC_FEEDBACK = booleanPreferencesKey("haptic_feedback")
    }

    val settingsFlow: Flow<AppSettings> = context.volumePowerDataStore.data
        .catch { exception ->
            if (exception is IOException) {
                emit(emptyPreferences())
            } else {
                throw exception
            }
        }
        .map { prefs ->
            AppSettings(
                masterEnabled = prefs[Keys.MASTER_ENABLED] ?: true,
                screenOnWakeEnabled = prefs[Keys.SCREEN_ON_WAKE] ?: true,
                screenOffLockEnabled = prefs[Keys.SCREEN_OFF_LOCK] ?: true,
                volumeUpAction = parseAction(prefs[Keys.VOLUME_UP_ACTION], VolumeAction.WAKE_SCREEN),
                volumeDownAction = parseAction(prefs[Keys.VOLUME_DOWN_ACTION], VolumeAction.LOCK_SCREEN),
                volumeUpDoublePressEnabled = prefs[Keys.VOL_UP_DOUBLE_ENABLED] ?: true,
                volumeUpDoublePressAction = parseAction(prefs[Keys.VOL_UP_DOUBLE_ACTION], VolumeAction.WAKE_SCREEN),
                volumeDownDoublePressEnabled = prefs[Keys.VOL_DOWN_DOUBLE_ENABLED] ?: false,
                volumeDownDoublePressAction = parseAction(prefs[Keys.VOL_DOWN_DOUBLE_ACTION], VolumeAction.LOCK_SCREEN),
                combinedChordEnabled = prefs[Keys.COMBINED_CHORD_ENABLED] ?: true,
                combinedChordAction = parseAction(prefs[Keys.COMBINED_CHORD_ACTION], VolumeAction.TOGGLE_SCREEN),
                doublePressWindowMs = prefs[Keys.DOUBLE_PRESS_WINDOW_MS] ?: 320L,
                chordWindowMs = prefs[Keys.CHORD_WINDOW_MS] ?: 180L,
                autoStartOnBoot = prefs[Keys.AUTO_START_ON_BOOT] ?: true,
                preferredLockMethod = parseLockMethod(prefs[Keys.PREFERRED_LOCK_METHOD]),
                preserveMediaVolumeOnMusic = prefs[Keys.PRESERVE_MEDIA_VOLUME] ?: true,
                hapticFeedbackEnabled = prefs[Keys.HAPTIC_FEEDBACK] ?: true
            )
        }

    suspend fun update(transform: (AppSettings) -> AppSettings) {
        context.volumePowerDataStore.edit { prefs ->
            val current = AppSettings(
                masterEnabled = prefs[Keys.MASTER_ENABLED] ?: true,
                screenOnWakeEnabled = prefs[Keys.SCREEN_ON_WAKE] ?: true,
                screenOffLockEnabled = prefs[Keys.SCREEN_OFF_LOCK] ?: true,
                volumeUpAction = parseAction(prefs[Keys.VOLUME_UP_ACTION], VolumeAction.WAKE_SCREEN),
                volumeDownAction = parseAction(prefs[Keys.VOLUME_DOWN_ACTION], VolumeAction.LOCK_SCREEN),
                volumeUpDoublePressEnabled = prefs[Keys.VOL_UP_DOUBLE_ENABLED] ?: true,
                volumeUpDoublePressAction = parseAction(prefs[Keys.VOL_UP_DOUBLE_ACTION], VolumeAction.WAKE_SCREEN),
                volumeDownDoublePressEnabled = prefs[Keys.VOL_DOWN_DOUBLE_ENABLED] ?: false,
                volumeDownDoublePressAction = parseAction(prefs[Keys.VOL_DOWN_DOUBLE_ACTION], VolumeAction.LOCK_SCREEN),
                combinedChordEnabled = prefs[Keys.COMBINED_CHORD_ENABLED] ?: true,
                combinedChordAction = parseAction(prefs[Keys.COMBINED_CHORD_ACTION], VolumeAction.TOGGLE_SCREEN),
                doublePressWindowMs = prefs[Keys.DOUBLE_PRESS_WINDOW_MS] ?: 320L,
                chordWindowMs = prefs[Keys.CHORD_WINDOW_MS] ?: 180L,
                autoStartOnBoot = prefs[Keys.AUTO_START_ON_BOOT] ?: true,
                preferredLockMethod = parseLockMethod(prefs[Keys.PREFERRED_LOCK_METHOD]),
                preserveMediaVolumeOnMusic = prefs[Keys.PRESERVE_MEDIA_VOLUME] ?: true,
                hapticFeedbackEnabled = prefs[Keys.HAPTIC_FEEDBACK] ?: true
            )
            val next = transform(current)
            prefs[Keys.MASTER_ENABLED] = next.masterEnabled
            prefs[Keys.SCREEN_ON_WAKE] = next.screenOnWakeEnabled
            prefs[Keys.SCREEN_OFF_LOCK] = next.screenOffLockEnabled
            prefs[Keys.VOLUME_UP_ACTION] = next.volumeUpAction.name
            prefs[Keys.VOLUME_DOWN_ACTION] = next.volumeDownAction.name
            prefs[Keys.VOL_UP_DOUBLE_ENABLED] = next.volumeUpDoublePressEnabled
            prefs[Keys.VOL_UP_DOUBLE_ACTION] = next.volumeUpDoublePressAction.name
            prefs[Keys.VOL_DOWN_DOUBLE_ENABLED] = next.volumeDownDoublePressEnabled
            prefs[Keys.VOL_DOWN_DOUBLE_ACTION] = next.volumeDownDoublePressAction.name
            prefs[Keys.COMBINED_CHORD_ENABLED] = next.combinedChordEnabled
            prefs[Keys.COMBINED_CHORD_ACTION] = next.combinedChordAction.name
            prefs[Keys.DOUBLE_PRESS_WINDOW_MS] = next.doublePressWindowMs.coerceIn(200L, 650L)
            prefs[Keys.CHORD_WINDOW_MS] = next.chordWindowMs.coerceIn(80L, 400L)
            prefs[Keys.AUTO_START_ON_BOOT] = next.autoStartOnBoot
            prefs[Keys.PREFERRED_LOCK_METHOD] = next.preferredLockMethod.name
            prefs[Keys.PRESERVE_MEDIA_VOLUME] = next.preserveMediaVolumeOnMusic
            prefs[Keys.HAPTIC_FEEDBACK] = next.hapticFeedbackEnabled
        }
    }

    private fun parseAction(raw: String?, fallback: VolumeAction): VolumeAction {
        return raw?.let { name -> VolumeAction.entries.firstOrNull { it.name == name } } ?: fallback
    }

    private fun parseLockMethod(raw: String?): LockMethod {
        return raw?.let { name -> LockMethod.entries.firstOrNull { it.name == name } }
            ?: LockMethod.ACCESSIBILITY_GLOBAL
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/service/VolumeButtonDetector.kt',
    name: 'VolumeButtonDetector.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Pure deterministic state machine handling single press, double press, and Volume Up + Down chord detection.',
    content: `package com.volumepowerpro.app.service

import com.volumepowerpro.app.data.AppSettings
import com.volumepowerpro.app.data.VolumeAction

enum class VolumeKey {
    UP,
    DOWN
}

sealed interface DetectedTrigger {
    data class Action(val label: String, val action: VolumeAction) : DetectedTrigger
    data class PendingDoublePress(val key: VolumeKey, val delayMs: Long, val fallbackAction: VolumeAction) : DetectedTrigger
    data object Ignored : DetectedTrigger
}

/**
 * Pure Kotlin detector with zero Android framework dependencies so timing logic
 * can be unit-tested reliably with JUnit on the JVM.
 */
class VolumeButtonDetector {
    private var lastKey: VolumeKey? = null
    private var lastPressMs: Long = 0L
    private var pendingKey: VolumeKey? = null
    private var pendingAtMs: Long = 0L

    fun onKeyDown(key: VolumeKey, nowMs: Long, settings: AppSettings): DetectedTrigger {
        if (!settings.masterEnabled) return DetectedTrigger.Ignored

        val elapsedSinceLast = nowMs - lastPressMs

        // 1. Check simultaneous Volume Up + Volume Down chord
        if (
            settings.combinedChordEnabled &&
            lastKey != null &&
            lastKey != key &&
            elapsedSinceLast in 0..settings.chordWindowMs
        ) {
            reset()
            return DetectedTrigger.Action("Volume Up + Volume Down", settings.combinedChordAction)
        }

        // 2. Check double press on the same button
        val doubleEnabled = if (key == VolumeKey.UP) {
            settings.volumeUpDoublePressEnabled
        } else {
            settings.volumeDownDoublePressEnabled
        }
        val doubleAction = if (key == VolumeKey.UP) {
            settings.volumeUpDoublePressAction
        } else {
            settings.volumeDownDoublePressAction
        }
        val singleAction = if (key == VolumeKey.UP) {
            settings.volumeUpAction
        } else {
            settings.volumeDownAction
        }

        if (
            doubleEnabled &&
            pendingKey == key &&
            (nowMs - pendingAtMs) in 0..settings.doublePressWindowMs
        ) {
            reset()
            val name = if (key == VolumeKey.UP) "Volume Up (Double)" else "Volume Down (Double)"
            return DetectedTrigger.Action(name, doubleAction)
        }

        // 3. Single press or queue for double press timeout
        lastKey = key
        lastPressMs = nowMs

        return if (doubleEnabled) {
            pendingKey = key
            pendingAtMs = nowMs
            DetectedTrigger.PendingDoublePress(key, settings.doublePressWindowMs, singleAction)
        } else {
            pendingKey = null
            val name = if (key == VolumeKey.UP) "Volume Up (Single)" else "Volume Down (Single)"
            DetectedTrigger.Action(name, singleAction)
        }
    }

    fun consumePendingIfStillActive(key: VolumeKey, startedAtMs: Long): Boolean {
        return if (pendingKey == key && pendingAtMs == startedAtMs) {
            pendingKey = null
            true
        } else {
            false
        }
    }

    fun reset() {
        lastKey = null
        lastPressMs = 0L
        pendingKey = null
        pendingAtMs = 0L
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/service/VolumeAccessibilityService.kt',
    name: 'VolumeAccessibilityService.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Core AccessibilityService intercepting hardware volume keys, performing global lock, and attempting supported WakeLock wake-up.',
    content: `package com.volumepowerpro.app.service

import android.accessibilityservice.AccessibilityService
import android.annotation.SuppressLint
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.hardware.camera2.CameraManager
import android.media.AudioManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.util.Log
import android.view.KeyEvent
import android.view.accessibility.AccessibilityEvent
import com.volumepowerpro.app.VolumePowerApp
import com.volumepowerpro.app.data.AppSettings
import com.volumepowerpro.app.data.LockMethod
import com.volumepowerpro.app.data.VolumeAction
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

class VolumeAccessibilityService : AccessibilityService() {

    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private val handler = Handler(Looper.getMainLooper())
    private val detector = VolumeButtonDetector()
    private var currentSettings = AppSettings()
    private var torchEnabled = false

    companion object {
        private const val TAG = "VolumePowerPro"
        private const val WAKE_TAG = "VolumePowerPro:DisplayWake"

        private val _isConnected = MutableStateFlow(false)
        val isConnected: StateFlow<Boolean> = _isConnected.asStateFlow()

        private val _lastStatus = MutableStateFlow("Service not yet connected.")
        val lastStatus: StateFlow<String> = _lastStatus.asStateFlow()

        @Volatile
        private var instance: VolumeAccessibilityService? = null

        fun triggerTestLock(context: Context): Result<String> {
            val active = instance
            if (active != null) {
                return active.lockScreenWithFallback()
            }
            return lockViaDeviceAdminOnly(context)
        }

        private fun lockViaDeviceAdminOnly(context: Context): Result<String> {
            return runCatching {
                val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
                val admin = ComponentName(context, PowerDeviceAdminReceiver::class.java)
                if (!dpm.isAdminActive(admin)) {
                    error("Enable Accessibility Service or Device Administrator first.")
                }
                dpm.lockNow()
                "Locked via Device Administrator."
            }
        }
    }

    override fun onServiceConnected() {
        super.onServiceConnected()
        instance = this
        _isConnected.value = true
        _lastStatus.value = "Connected and listening for permitted volume key events."

        val app = application as VolumePowerApp
        serviceScope.launch {
            app.settingsRepository.settingsFlow.collectLatest { settings ->
                currentSettings = settings
            }
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Window content retrieval is intentionally disabled for privacy.
    }

    override fun onInterrupt() {
        detector.reset()
        _lastStatus.value = "Service interrupted by Android system."
    }

    override fun onKeyEvent(event: KeyEvent): Boolean {
        if (!currentSettings.masterEnabled) return false

        val volumeKey = when (event.keyCode) {
            KeyEvent.KEYCODE_VOLUME_UP -> VolumeKey.UP
            KeyEvent.KEYCODE_VOLUME_DOWN -> VolumeKey.DOWN
            else -> return false
        }

        // Only evaluate initial DOWN edge (ignore auto-repeat and UP events)
        if (event.action != KeyEvent.ACTION_DOWN || event.repeatCount > 0) {
            return false
        }

        // Let users control media normally when audio/music is actively playing if enabled
        if (currentSettings.preserveMediaVolumeOnMusic && isMediaAudioActive()) {
            return false
        }

        val pressTime = SystemClock.uptimeMillis()
        return when (val trigger = detector.onKeyDown(volumeKey, pressTime, currentSettings)) {
            is DetectedTrigger.Ignored -> false
            is DetectedTrigger.Action -> {
                if (trigger.action == VolumeAction.NONE || trigger.action == VolumeAction.MEDIA_VOLUME) {
                    false
                } else {
                    dispatchAction(trigger.label, trigger.action)
                    true
                }
            }
            is DetectedTrigger.PendingDoublePress -> {
                handler.postDelayed({
                    if (detector.consumePendingIfStillActive(trigger.key, pressTime)) {
                        if (trigger.fallbackAction != VolumeAction.NONE &&
                            trigger.fallbackAction != VolumeAction.MEDIA_VOLUME
                        ) {
                            dispatchAction("Single Press (Timeout)", trigger.fallbackAction)
                        }
                    }
                }, trigger.delayMs)
                true
            }
        }
    }

    private fun dispatchAction(label: String, action: VolumeAction) {
        val powerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
        val isInteractive = powerManager.isInteractive

        val resolved = when (action) {
            VolumeAction.TOGGLE_SCREEN -> if (isInteractive) VolumeAction.LOCK_SCREEN else VolumeAction.WAKE_SCREEN
            else -> action
        }

        val result: Result<String> = when (resolved) {
            VolumeAction.LOCK_SCREEN -> {
                if (!currentSettings.screenOffLockEnabled) {
                    Result.success("Screen lock disabled in settings.")
                } else {
                    lockScreenWithFallback()
                }
            }
            VolumeAction.WAKE_SCREEN -> {
                if (!currentSettings.screenOnWakeEnabled) {
                    Result.success("Screen wake disabled in settings.")
                } else {
                    attemptSupportedWake(powerManager)
                }
            }
            VolumeAction.FLASHLIGHT_HINT -> toggleTorch()
            VolumeAction.NONE, VolumeAction.MEDIA_VOLUME, VolumeAction.TOGGLE_SCREEN -> Result.success("No action.")
        }

        result.onSuccess { message ->
            _lastStatus.value = "$label → $message"
            if (currentSettings.hapticFeedbackEnabled) triggerLightHaptic()
        }.onFailure { err ->
            Log.w(TAG, "Action failed for $label: \${err.message}")
            _lastStatus.value = "$label failed: \${err.message}"
        }
    }

    private fun lockScreenWithFallback(): Result<String> {
        val preferAccessibility = currentSettings.preferredLockMethod == LockMethod.ACCESSIBILITY_GLOBAL

        if (preferAccessibility) {
            val locked = performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN)
            if (locked) return Result.success("Screen locked via AccessibilityService.")
            return lockViaDeviceAdminFallback()
        }

        val adminResult = lockViaDeviceAdminFallback()
        if (adminResult.isSuccess) return adminResult
        val locked = performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN)
        return if (locked) {
            Result.success("Device Admin inactive; locked via AccessibilityService.")
        } else {
            adminResult
        }
    }

    private fun lockViaDeviceAdminFallback(): Result<String> {
        return runCatching {
            val dpm = getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
            val admin = ComponentName(this, PowerDeviceAdminReceiver::class.java)
            if (!dpm.isAdminActive(admin)) {
                error("Accessibility lock failed and Device Admin is not active.")
            }
            dpm.lockNow()
            "Screen locked via Device Administrator."
        }
    }

    /**
     * Attempts display wake-up strictly through supported Android PowerManager APIs.
     * NOTE: On Android 9+ deep sleep, the OS itself may block hardware volume key
     * delivery to AccessibilityService. Never rely on undocumented workarounds.
     */
    @Suppress("DEPRECATION")
    @SuppressLint("WakelockTimeout")
    private fun attemptSupportedWake(powerManager: PowerManager): Result<String> {
        return runCatching {
            val wakeLock = powerManager.newWakeLock(
                PowerManager.SCREEN_BRIGHT_WAKE_LOCK or PowerManager.ACQUIRE_CAUSES_WAKEUP,
                WAKE_TAG
            )
            wakeLock.acquire(3_000L)
            if (wakeLock.isHeld) {
                wakeLock.release()
            }
            "WakeLock pulse sent via supported PowerManager API."
        }
    }

    private fun toggleTorch(): Result<String> {
        return runCatching {
            val cm = getSystemService(Context.CAMERA_SERVICE) as CameraManager
            val cameraId = cm.cameraIdList.firstOrNull() ?: error("No rear camera flash found.")
            torchEnabled = !torchEnabled
            cm.setTorchMode(cameraId, torchEnabled)
            if (torchEnabled) "Flashlight turned ON." else "Flashlight turned OFF."
        }
    }

    private fun isMediaAudioActive(): Boolean {
        val audioManager = getSystemService(Context.AUDIO_SERVICE) as AudioManager
        return audioManager.isMusicActive
    }

    private fun triggerLightHaptic() {
        runCatching {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                (getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager).defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            }
            if (vibrator.hasVibrator()) {
                vibrator.vibrate(VibrationEffect.createOneShot(25L, VibrationEffect.DEFAULT_AMPLITUDE))
            }
        }
    }

    override fun onDestroy() {
        instance = null
        _isConnected.value = false
        _lastStatus.value = "Service stopped."
        handler.removeCallbacksAndMessages(null)
        serviceScope.cancel()
        super.onDestroy()
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/service/PowerDeviceAdminReceiver.kt',
    name: 'PowerDeviceAdminReceiver.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Minimal DeviceAdminReceiver supporting only force-lock fallback.',
    content: `package com.volumepowerpro.app.service

import android.app.admin.DeviceAdminReceiver
import android.content.Context
import android.content.Intent
import android.widget.Toast

class PowerDeviceAdminReceiver : DeviceAdminReceiver() {
    override fun onEnabled(context: Context, intent: Intent) {
        Toast.makeText(
            context,
            "Volume Power Pro fallback screen lock enabled.",
            Toast.LENGTH_SHORT
        ).show()
    }

    override fun onDisabled(context: Context, intent: Intent) {
        Toast.makeText(
            context,
            "Volume Power Pro fallback screen lock disabled.",
            Toast.LENGTH_SHORT
        ).show()
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/service/VolumeKeepAliveService.kt',
    name: 'VolumeKeepAliveService.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Optional foreground service using Android 14+ specialUse type for aggressive OEM battery managers.',
    content: `package com.volumepowerpro.app.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.volumepowerpro.app.MainActivity
import com.volumepowerpro.app.R

class VolumeKeepAliveService : Service() {

    companion object {
        private const val CHANNEL_ID = "volume_power_keep_alive"
        private const val NOTIFICATION_ID = 4102

        fun start(context: Context) {
            val intent = Intent(context, VolumeKeepAliveService::class.java)
            context.startForegroundService(intent)
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, VolumeKeepAliveService::class.java))
        }
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val notification = buildNotification()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun createNotificationChannel() {
        val manager = getSystemService(NotificationManager::class.java)
        val channel = NotificationChannel(
            CHANNEL_ID,
            getString(R.string.keep_alive_channel_name),
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = getString(R.string.keep_alive_channel_description)
            setShowBadge(false)
        }
        manager.createNotificationChannel(channel)
    }

    private fun buildNotification(): Notification {
        val openIntent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            openIntent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_power_volume_logo)
            .setContentTitle(getString(R.string.keep_alive_notification_title))
            .setContentText(getString(R.string.keep_alive_notification_text))
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/service/BootCompletedReceiver.kt',
    name: 'BootCompletedReceiver.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Restores optional keep-alive helper after reboot if user enabled Auto-Start in DataStore.',
    content: `package com.volumepowerpro.app.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.volumepowerpro.app.VolumePowerApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

class BootCompletedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED &&
            intent.action != Intent.ACTION_MY_PACKAGE_REPLACED
        ) {
            return
        }

        val pendingResult = goAsync()
        val app = context.applicationContext as VolumePowerApp

        CoroutineScope(Dispatchers.IO).launch {
            try {
                val settings = app.settingsRepository.settingsFlow.first()
                if (settings.masterEnabled && settings.autoStartOnBoot) {
                    // Android automatically rebinds enabled AccessibilityServices after boot.
                    // Start the optional foreground helper only when requested & permitted.
                    runCatching {
                        VolumeKeepAliveService.start(context.applicationContext)
                    }.onFailure { err ->
                        Log.w("VolumePowerPro", "Foreground start deferred by OS: \${err.message}")
                    }
                }
            } finally {
                pendingResult.finish()
            }
        }
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/util/PermissionHelper.kt',
    name: 'PermissionHelper.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Checks Accessibility, Device Admin, and Battery Optimization status and builds safe system Intents.',
    content: `package com.volumepowerpro.app.util

import android.accessibilityservice.AccessibilityServiceInfo
import android.annotation.SuppressLint
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.PowerManager
import android.provider.Settings
import android.view.accessibility.AccessibilityManager
import com.volumepowerpro.app.service.PowerDeviceAdminReceiver
import com.volumepowerpro.app.service.VolumeAccessibilityService

object PermissionHelper {

    fun isAccessibilityEnabled(context: Context): Boolean {
        val manager = context.getSystemService(Context.ACCESSIBILITY_SERVICE) as AccessibilityManager
        val enabledServices = manager.getEnabledAccessibilityServiceList(
            AccessibilityServiceInfo.FEEDBACK_ALL_MASK
        )
        val expectedComponent = ComponentName(context, VolumeAccessibilityService::class.java)
        return enabledServices.any { info ->
            val serviceInfo = info.resolveInfo.serviceInfo
            serviceInfo.packageName == expectedComponent.packageName &&
                serviceInfo.name == expectedComponent.className
        }
    }

    fun isDeviceAdminEnabled(context: Context): Boolean {
        val dpm = context.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
        val admin = ComponentName(context, PowerDeviceAdminReceiver::class.java)
        return dpm.isAdminActive(admin)
    }

    fun isBatteryUnrestricted(context: Context): Boolean {
        val pm = context.getSystemService(Context.POWER_SERVICE) as PowerManager
        return pm.isIgnoringBatteryOptimizations(context.packageName)
    }

    fun openAccessibilitySettings(context: Context) {
        context.startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        })
    }

    fun requestDeviceAdmin(context: Context) {
        val admin = ComponentName(context, PowerDeviceAdminReceiver::class.java)
        val intent = Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN).apply {
            putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, admin)
            putExtra(
                DevicePolicyManager.EXTRA_ADD_EXPLANATION,
                "Optional fallback permission allowing Volume Power Pro to lock your screen when Accessibility lock is unavailable."
            )
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        context.startActivity(intent)
    }

    @SuppressLint("BatteryLife")
    fun requestIgnoreBatteryOptimization(context: Context) {
        val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
            data = Uri.parse("package:\${context.packageName}")
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        runCatching { context.startActivity(intent) }.onFailure {
            context.startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            })
        }
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/util/OemCompatibility.kt',
    name: 'OemCompatibility.kt',
    category: 'kotlin',
    language: 'kotlin',
    description: 'Detects device manufacturer and provides honest battery & Auto-start guidance.',
    content: `package com.volumepowerpro.app.util

import android.os.Build

data class OemGuidance(
    val manufacturer: String,
    val wakeSupportNote: String,
    val batteryTip: String,
    val autoStartTip: String
)

object OemCompatibility {
    fun currentDeviceGuidance(): OemGuidance {
        val brand = Build.MANUFACTURER.lowercase()
        return when {
            brand.contains("samsung") -> OemGuidance(
                manufacturer = "Samsung (One UI)",
                wakeSupportNote = "Volume lock works reliably. Deep-sleep volume wake is generally blocked; pair with Double-Tap to Wake.",
                batteryTip = "Settings > Apps > Volume Power Pro > Battery > Unrestricted.",
                autoStartTip = "Settings > Device Care > Battery > Background usage limits > Never sleeping apps."
            )
            brand.contains("xiaomi") || brand.contains("redmi") || brand.contains("poco") -> OemGuidance(
                manufacturer = "Xiaomi (HyperOS / MIUI)",
                wakeSupportNote = "Lock works after granting Accessibility. Background killing is aggressive unless Autostart is enabled.",
                batteryTip = "App Info > Battery Saver > No restrictions.",
                autoStartTip = "Security App > Permissions > Background Autostart > Enable Volume Power Pro."
            )
            brand.contains("oneplus") || brand.contains("oppo") || brand.contains("realme") -> OemGuidance(
                manufacturer = "OnePlus / Oppo / Realme",
                wakeSupportNote = "Screen lock is supported; screen-off volume wake is usually intercepted only during media playback or WakeLock states.",
                batteryTip = "App Info > Battery Usage > Allow background activity & Allow auto launch.",
                autoStartTip = "Lock app in Recents view to reduce force-stop after clearing memory."
            )
            brand.contains("google") -> OemGuidance(
                manufacturer = "Google Pixel",
                wakeSupportNote = "Cleanest Accessibility lock reliability. Standard Android blocks volume key wake in Doze deep sleep.",
                batteryTip = "App Info > App Battery Usage > Unrestricted.",
                autoStartTip = "Android automatically rebinds enabled Accessibility Services on boot."
            )
            else -> OemGuidance(
                manufacturer = Build.MANUFACTURER.replaceFirstChar { it.uppercase() },
                wakeSupportNote = "Screen locking works via AccessibilityService (API 28+). Screen-off volume wake depends on vendor kernel policy.",
                batteryTip = "Set app Battery Optimization to Unrestricted in Android Settings.",
                autoStartTip = "Enable Auto-start / Background launch in your device security manager if available."
            )
        }
    }
}
`,
  },
];
