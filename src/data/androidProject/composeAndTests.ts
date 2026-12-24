import { AndroidProjectFile } from '../../types/app';

export const COMPOSE_AND_TEST_FILES: AndroidProjectFile[] = [
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/MainActivity.kt',
    name: 'MainActivity.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'Single-Activity Jetpack Compose host with edge-to-edge layout and bottom navigation.',
    content: `package com.volumepowerpro.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Dashboard
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.PhoneAndroid
import androidx.compose.material.icons.outlined.Security
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.volumepowerpro.app.ui.screens.AboutScreen
import com.volumepowerpro.app.ui.screens.CompatibilityScreen
import com.volumepowerpro.app.ui.screens.DashboardScreen
import com.volumepowerpro.app.ui.screens.PermissionsScreen
import com.volumepowerpro.app.ui.theme.VolumePowerProTheme
import com.volumepowerpro.app.ui.viewmodel.DashboardViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            VolumePowerProTheme {
                VolumePowerNavHost()
            }
        }
    }
}

private enum class Dest(val route: String, val label: String) {
    DASHBOARD("dashboard", "Dashboard"),
    PERMISSIONS("permissions", "Permissions"),
    COMPATIBILITY("compatibility", "Devices"),
    ABOUT("about", "About")
}

@Composable
private fun VolumePowerNavHost(vm: DashboardViewModel = viewModel()) {
    val navController = rememberNavController()
    val backStack by navController.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route ?: Dest.DASHBOARD.route
    val uiState by vm.uiState.collectAsStateWithLifecycle()

    val lifecycleOwner = LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                vm.refreshPermissionStatuses()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    Scaffold(
        bottomBar = {
            NavigationBar {
                Dest.entries.forEach { dest ->
                    val icon = when (dest) {
                        Dest.DASHBOARD -> Icons.Outlined.Dashboard
                        Dest.PERMISSIONS -> Icons.Outlined.Security
                        Dest.COMPATIBILITY -> Icons.Outlined.PhoneAndroid
                        Dest.ABOUT -> Icons.Outlined.Info
                    }
                    NavigationBarItem(
                        selected = currentRoute == dest.route,
                        onClick = {
                            navController.navigate(dest.route) {
                                popUpTo(Dest.DASHBOARD.route) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        icon = { Icon(icon, contentDescription = dest.label) },
                        label = { Text(dest.label) }
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = Dest.DASHBOARD.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(Dest.DASHBOARD.route) {
                DashboardScreen(
                    state = uiState,
                    onMasterToggle = vm::setMasterEnabled,
                    onScreenOnToggle = vm::setScreenOnWakeEnabled,
                    onScreenOffToggle = vm::setScreenOffLockEnabled,
                    onVolumeUpAction = vm::setVolumeUpAction,
                    onVolumeDownAction = vm::setVolumeDownAction,
                    onDoublePressToggle = vm::setVolumeUpDoublePressEnabled,
                    onCombinedToggle = vm::setCombinedChordEnabled,
                    onAutoStartToggle = vm::setAutoStartOnBoot,
                    onTestLockClick = vm::testScreenLock,
                    onOpenPermissions = { navController.navigate(Dest.PERMISSIONS.route) }
                )
            }
            composable(Dest.PERMISSIONS.route) {
                PermissionsScreen(
                    state = uiState,
                    onRefresh = vm::refreshPermissionStatuses
                )
            }
            composable(Dest.COMPATIBILITY.route) {
                CompatibilityScreen()
            }
            composable(Dest.ABOUT.route) {
                AboutScreen()
            }
        }
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/ui/theme/Color.kt',
    name: 'Color.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'Neutral slate and steel-teal color palette matching the utility design system.',
    content: `package com.volumepowerpro.app.ui.theme

import androidx.compose.ui.graphics.Color

val SlateInk = Color(0xFF0F172A)
val SlateSurface = Color(0xFFFFFFFF)
val SlateCanvas = Color(0xFFF4F6F8)
val SlateMuted = Color(0xFF475569)
val SlateBorder = Color(0xFFE2E8F0)
val SteelTeal = Color(0xFF0F766E)
val SteelTealSoft = Color(0xFFF0FDFA)
val AmberWarn = Color(0xFFB45309)
val CrimsonError = Color(0xFFB91C1C)
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/ui/theme/Type.kt',
    name: 'Type.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'Material 3 Typography scale for crisp utility hierarchy.',
    content: `package com.volumepowerpro.app.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

val AppTypography = Typography(
    headlineSmall = TextStyle(
        fontSize = 22.sp,
        lineHeight = 28.sp,
        fontWeight = FontWeight.Bold,
        letterSpacing = (-0.3).sp
    ),
    titleMedium = TextStyle(
        fontSize = 16.sp,
        lineHeight = 22.sp,
        fontWeight = FontWeight.SemiBold
    ),
    bodyMedium = TextStyle(
        fontSize = 14.sp,
        lineHeight = 20.sp,
        fontWeight = FontWeight.Normal
    ),
    labelMedium = TextStyle(
        fontSize = 12.sp,
        lineHeight = 16.sp,
        fontWeight = FontWeight.Medium
    )
)
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/ui/theme/Theme.kt',
    name: 'Theme.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'Material 3 Theme wrapper for Volume Power Pro.',
    content: `package com.volumepowerpro.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val LightColors = lightColorScheme(
    primary = SteelTeal,
    onPrimary = SlateSurface,
    primaryContainer = SteelTealSoft,
    onPrimaryContainer = SlateInk,
    background = SlateCanvas,
    onBackground = SlateInk,
    surface = SlateSurface,
    onSurface = SlateInk,
    outline = SlateBorder
)

@Composable
fun VolumePowerProTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = LightColors,
        typography = AppTypography,
        content = content
    )
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/ui/viewmodel/DashboardViewModel.kt',
    name: 'DashboardViewModel.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'MVVM ViewModel combining DataStore settings flow with live permission checks and service feedback.',
    content: `package com.volumepowerpro.app.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.volumepowerpro.app.VolumePowerApp
import com.volumepowerpro.app.data.AppSettings
import com.volumepowerpro.app.data.VolumeAction
import com.volumepowerpro.app.service.VolumeAccessibilityService
import com.volumepowerpro.app.util.PermissionHelper
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class DashboardUiState(
    val settings: AppSettings = AppSettings(),
    val accessibilityEnabled: Boolean = false,
    val deviceAdminEnabled: Boolean = false,
    val batteryUnrestricted: Boolean = false,
    val serviceConnected: Boolean = false,
    val feedbackMessage: String? = null
)

class DashboardViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = (application as VolumePowerApp).settingsRepository

    private val permissionsState = MutableStateFlow(readPermissions())
    private val localFeedback = MutableStateFlow<String?>(null)

    val uiState: StateFlow<DashboardUiState> = combine(
        repository.settingsFlow,
        permissionsState,
        VolumeAccessibilityService.isConnected,
        VolumeAccessibilityService.lastStatus,
        localFeedback
    ) { settings, perms, connected, lastStatus, feedback ->
        DashboardUiState(
            settings = settings,
            accessibilityEnabled = perms.first,
            deviceAdminEnabled = perms.second,
            batteryUnrestricted = perms.third,
            serviceConnected = connected,
            feedbackMessage = feedback ?: lastStatus
        )
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000L),
        initialValue = DashboardUiState()
    )

    fun refreshPermissionStatuses() {
        permissionsState.value = readPermissions()
    }

    fun setMasterEnabled(enabled: Boolean) {
        viewModelScope.launch { repository.update { it.copy(masterEnabled = enabled) } }
    }

    fun setScreenOnWakeEnabled(enabled: Boolean) {
        viewModelScope.launch { repository.update { it.copy(screenOnWakeEnabled = enabled) } }
    }

    fun setScreenOffLockEnabled(enabled: Boolean) {
        viewModelScope.launch { repository.update { it.copy(screenOffLockEnabled = enabled) } }
    }

    fun setVolumeUpAction(action: VolumeAction) {
        viewModelScope.launch { repository.update { it.copy(volumeUpAction = action) } }
    }

    fun setVolumeDownAction(action: VolumeAction) {
        viewModelScope.launch { repository.update { it.copy(volumeDownAction = action) } }
    }

    fun setVolumeUpDoublePressEnabled(enabled: Boolean) {
        viewModelScope.launch { repository.update { it.copy(volumeUpDoublePressEnabled = enabled) } }
    }

    fun setCombinedChordEnabled(enabled: Boolean) {
        viewModelScope.launch { repository.update { it.copy(combinedChordEnabled = enabled) } }
    }

    fun setAutoStartOnBoot(enabled: Boolean) {
        viewModelScope.launch { repository.update { it.copy(autoStartOnBoot = enabled) } }
    }

    fun testScreenLock() {
        val result = VolumeAccessibilityService.triggerTestLock(getApplication())
        localFeedback.value = result.fold(
            onSuccess = { it },
            onFailure = { it.message ?: "Unable to lock screen. Check permissions." }
        )
    }

    private fun readPermissions(): Triple<Boolean, Boolean, Boolean> {
        val ctx = getApplication<Application>()
        return Triple(
            PermissionHelper.isAccessibilityEnabled(ctx),
            PermissionHelper.isDeviceAdminEnabled(ctx),
            PermissionHelper.isBatteryUnrestricted(ctx)
        )
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/ui/screens/DashboardScreen.kt',
    name: 'DashboardScreen.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'Main Jetpack Compose Dashboard with master toggle, button rules, status rows, and test lock button.',
    content: `package com.volumepowerpro.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.volumepowerpro.app.data.VolumeAction
import com.volumepowerpro.app.ui.viewmodel.DashboardUiState

@Composable
fun DashboardScreen(
    state: DashboardUiState,
    onMasterToggle: (Boolean) -> Unit,
    onScreenOnToggle: (Boolean) -> Unit,
    onScreenOffToggle: (Boolean) -> Unit,
    onVolumeUpAction: (VolumeAction) -> Unit,
    onVolumeDownAction: (VolumeAction) -> Unit,
    onDoublePressToggle: (Boolean) -> Unit,
    onCombinedToggle: (Boolean) -> Unit,
    onAutoStartToggle: (Boolean) -> Unit,
    onTestLockClick: () -> Unit,
    onOpenPermissions: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = "VOLUME POWER PRO",
            style = MaterialTheme.typography.headlineSmall
        )
        Text(
            text = "Hardware volume button alternative for broken power buttons.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.72f)
        )

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Master Service", style = MaterialTheme.typography.titleMedium)
                    Text(
                        text = if (state.settings.masterEnabled) "Active · Listening when permitted" else "Paused · System defaults restored",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
                Switch(
                    checked = state.settings.masterEnabled,
                    onCheckedChange = onMasterToggle
                )
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Screen Controls", style = MaterialTheme.typography.titleMedium)
                SettingSwitchRow("Screen ON attempt", "Supported WakeLock APIs only", state.settings.screenOnWakeEnabled, onScreenOnToggle)
                HorizontalDivider()
                SettingSwitchRow("Screen OFF lock", "Accessibility global lock / Device Admin", state.settings.screenOffLockEnabled, onScreenOffToggle)
                HorizontalDivider()
                SettingSwitchRow("Volume Up double press", "320 ms window detection", state.settings.volumeUpDoublePressEnabled, onDoublePressToggle)
                HorizontalDivider()
                SettingSwitchRow("Volume Up + Down chord", "Toggle screen state", state.settings.combinedChordEnabled, onCombinedToggle)
                HorizontalDivider()
                SettingSwitchRow("Auto-start after reboot", "Restore helper via BootReceiver", state.settings.autoStartOnBoot, onAutoStartToggle)
            }
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Permission Status", style = MaterialTheme.typography.titleMedium)
                StatusLine("Accessibility Service", if (state.accessibilityEnabled) "Enabled" else "Required")
                StatusLine("Device Administrator", if (state.deviceAdminEnabled) "Active" else "Optional")
                StatusLine("Battery Optimization", if (state.batteryUnrestricted) "Unrestricted" else "Restricted")
                Spacer(modifier = Modifier.height(4.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(onClick = onTestLockClick) {
                        Text("Test Screen Lock")
                    }
                    OutlinedButton(onClick = onOpenPermissions) {
                        Text("Setup Permissions")
                    }
                }
                state.feedbackMessage?.let { msg ->
                    Text(
                        text = msg,
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
            }
        }
    }
}

@Composable
private fun SettingSwitchRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.bodyMedium)
            Text(
                subtitle,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.65f)
            )
        }
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}

@Composable
private fun StatusLine(label: String, status: String) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, style = MaterialTheme.typography.bodyMedium)
        Text(status, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/ui/screens/PermissionsScreen.kt',
    name: 'PermissionsScreen.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'Dedicated permission setup screen explaining why each Android permission is needed.',
    content: `package com.volumepowerpro.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.volumepowerpro.app.ui.viewmodel.DashboardUiState
import com.volumepowerpro.app.util.PermissionHelper

@Composable
fun PermissionsScreen(state: DashboardUiState, onRefresh: () -> Unit) {
    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Permissions Setup", style = MaterialTheme.typography.headlineSmall)
        Text(
            "Only permissions essential for volume-button control are requested. No internet or personal data access exists.",
            style = MaterialTheme.typography.bodyMedium
        )

        PermissionCard(
            title = "Accessibility Service",
            status = if (state.accessibilityEnabled) "Enabled" else "Not enabled",
            explanation = "Listens for hardware Volume Up/Down key events and runs GLOBAL_ACTION_LOCK_SCREEN. Window content reading is turned off.",
            buttonLabel = "Open Accessibility Settings",
            onClick = { PermissionHelper.openAccessibilitySettings(context) }
        )

        PermissionCard(
            title = "Device Administrator (Optional)",
            status = if (state.deviceAdminEnabled) "Active" else "Not active",
            explanation = "Fallback force-lock permission used only if Accessibility locking fails on older vendor ROMs.",
            buttonLabel = "Manage Device Admin",
            onClick = { PermissionHelper.requestDeviceAdmin(context) }
        )

        PermissionCard(
            title = "Battery Optimization",
            status = if (state.batteryUnrestricted) "Unrestricted" else "Optimized",
            explanation = "Prevents Android Doze from killing the helper service while your screen is locked.",
            buttonLabel = "Set Unrestricted",
            onClick = { PermissionHelper.requestIgnoreBatteryOptimization(context) }
        )

        OutlinedButton(onClick = onRefresh, modifier = Modifier.fillMaxWidth()) {
            Text("Refresh Status")
        }
    }
}

@Composable
private fun PermissionCard(
    title: String,
    status: String,
    explanation: String,
    buttonLabel: String,
    onClick: () -> Unit
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("$title · $status", style = MaterialTheme.typography.titleMedium)
            Text(explanation, style = MaterialTheme.typography.bodyMedium)
            Button(onClick = onClick) { Text(buttonLabel) }
        }
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/ui/screens/CompatibilityScreen.kt',
    name: 'CompatibilityScreen.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'Honest manufacturer compatibility & Android OS screen-off limitation guide.',
    content: `package com.volumepowerpro.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.volumepowerpro.app.util.OemCompatibility

@Composable
fun CompatibilityScreen() {
    val guidance = OemCompatibility.currentDeviceGuidance()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Device Compatibility", style = MaterialTheme.typography.headlineSmall)
        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Detected: \${guidance.manufacturer}", style = MaterialTheme.typography.titleMedium)
                Text(guidance.wakeSupportNote, style = MaterialTheme.typography.bodyMedium)
                Text("Battery setting: \${guidance.batteryTip}", style = MaterialTheme.typography.bodyMedium)
                Text("Auto-start tip: \${guidance.autoStartTip}", style = MaterialTheme.typography.bodyMedium)
            }
        }
        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Honest Android Limitation", style = MaterialTheme.typography.titleMedium)
                Text(
                    "Android 9+ does not guarantee that standard apps can intercept physical volume buttons when the display is fully asleep in Doze mode. For waking the screen reliably alongside a broken power button, enable built-in Double-Tap to Wake, Lift to Wake, or Fingerprint unlock.",
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/main/java/com/volumepowerpro/app/ui/screens/AboutScreen.kt',
    name: 'AboutScreen.kt',
    category: 'compose',
    language: 'kotlin',
    description: 'Privacy commitments, version metadata, and zero-telemetry disclosure.',
    content: `package com.volumepowerpro.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun AboutScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Text("About VOLUME POWER PRO", style = MaterialTheme.typography.headlineSmall)
        Text("Version 1.0.0 · Minimum Android 9 (API 28) · Target API 35")
        Text(
            "Privacy & Security Commitments:\n" +
                "• Zero internet permission declared in AndroidManifest.xml.\n" +
                "• No analytics, ads, trackers, or personal data collection.\n" +
                "• Accessibility window-content retrieval is explicitly disabled.\n" +
                "• All settings stay locally on your phone via Jetpack DataStore.\n" +
                "• Instant one-tap Master Service disable from the Dashboard."
        )
    }
}
`,
  },
  {
    path: 'VolumePowerPro/app/src/test/java/com/volumepowerpro/app/VolumeButtonDetectorTest.kt',
    name: 'VolumeButtonDetectorTest.kt',
    category: 'tests',
    language: 'kotlin',
    description: 'JUnit 4 unit tests covering single press, double press window, chord combo, and master switch.',
    content: `package com.volumepowerpro.app

import com.volumepowerpro.app.data.AppSettings
import com.volumepowerpro.app.data.VolumeAction
import com.volumepowerpro.app.service.DetectedTrigger
import com.volumepowerpro.app.service.VolumeButtonDetector
import com.volumepowerpro.app.service.VolumeKey
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class VolumeButtonDetectorTest {

    @Test
    fun singlePressVolumeDownLocksScreenImmediatelyWhenDoubleDisabled() {
        val detector = VolumeButtonDetector()
        val settings = AppSettings(volumeDownDoublePressEnabled = false)

        val result = detector.onKeyDown(VolumeKey.DOWN, 1_000L, settings)
        assertTrue(result is DetectedTrigger.Action)
        assertEquals(VolumeAction.LOCK_SCREEN, (result as DetectedTrigger.Action).action)
    }

    @Test
    fun doublePressVolumeUpTriggersWithinConfiguredWindow() {
        val detector = VolumeButtonDetector()
        val settings = AppSettings(volumeUpDoublePressEnabled = true, doublePressWindowMs = 320L)

        val first = detector.onKeyDown(VolumeKey.UP, 1_000L, settings)
        assertTrue(first is DetectedTrigger.PendingDoublePress)

        val second = detector.onKeyDown(VolumeKey.UP, 1_240L, settings)
        assertTrue(second is DetectedTrigger.Action)
        assertEquals("Volume Up (Double)", (second as DetectedTrigger.Action).label)
    }

    @Test
    fun simultaneousUpAndDownTriggersChordAction() {
        val detector = VolumeButtonDetector()
        val settings = AppSettings(combinedChordEnabled = true, chordWindowMs = 180L)

        detector.onKeyDown(VolumeKey.UP, 1_000L, settings)
        val chord = detector.onKeyDown(VolumeKey.DOWN, 1_120L, settings)

        assertTrue(chord is DetectedTrigger.Action)
        assertEquals(VolumeAction.TOGGLE_SCREEN, (chord as DetectedTrigger.Action).action)
    }

    @Test
    fun masterOffIgnoresAllHardwareEvents() {
        val detector = VolumeButtonDetector()
        val result = detector.onKeyDown(VolumeKey.DOWN, 1_000L, AppSettings(masterEnabled = false))
        assertEquals(DetectedTrigger.Ignored, result)
    }
}
`,
  },
  {
    path: 'VolumePowerPro/README.md',
    name: 'README.md',
    category: 'docs',
    language: 'markdown',
    description: 'Architecture overview, privacy guarantees, and Android OS hardware-button limitations.',
    content: `# VOLUME POWER PRO

Native Android utility built with **Kotlin**, **Jetpack Compose (Material 3)**, **MVVM**, and **Jetpack DataStore** to help operate devices with a damaged physical Power Button.

## Architecture
- **minSdk:** 28 (Android 9.0) — native \`GLOBAL_ACTION_LOCK_SCREEN\`
- **targetSdk / compileSdk:** 35 (Android 15)
- **Local Storage:** Jetpack Preferences DataStore (zero network permission)
- **Services:**
  - \`VolumeAccessibilityService\` (filters Volume Up/Down key events only; \`canRetrieveWindowContent="false"\`)
  - \`PowerDeviceAdminReceiver\` (optional minimal \`force-lock\` fallback)
  - \`VolumeKeepAliveService\` (optional foreground helper with \`specialUse\` FGS type)
  - \`BootCompletedReceiver\` (restores helper after reboot when enabled)

## Honest Android Limitations
Standard unrooted Android apps **cannot guarantee** hardware Volume key wake-up when the display is completely off in deep Doze sleep.
- **Screen Lock (ON → OFF):** Fully reliable via \`AccessibilityService.performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN)\` or \`DevicePolicyManager.lockNow()\`.
- **Screen Wake (OFF → ON):** Uses supported \`PowerManager.WakeLock\` APIs when key events reach the service. Pair with built-in Double-Tap to Wake, Lift to Wake, or Fingerprint unlock for reliable wake-up.

## Quick Start
1. Extract this archive and open \`VolumePowerPro/\` in **Android Studio Ladybug or newer**.
2. Let Gradle sync with JDK 17.
3. Run unit tests: \`./gradlew testDebugUnitTest\`
4. Build Debug APK: \`./gradlew assembleDebug\`
`,
  },
  {
    path: 'VolumePowerPro/BUILD_INSTRUCTIONS.md',
    name: 'BUILD_INSTRUCTIONS.md',
    category: 'docs',
    language: 'markdown',
    description: 'Step-by-step instructions to generate signed Release APKs, Debug APKs, and install via ADB.',
    content: `# Build & Installation Instructions

## 1. Prerequisites
- Android Studio Ladybug (2024.2.1) or newer
- JDK 17
- Android SDK Platform 35 & Build-Tools 35.0.0

## 2. Build a Debug APK
\`\`\`bash
cd VolumePowerPro
./gradlew assembleDebug
\`\`\`
Output APK:
\`app/build/outputs/apk/debug/app-debug.apk\`

Install onto a connected phone (USB debugging enabled):
\`\`\`bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
\`\`\`

## 3. Generate a Release Keystore
\`\`\`bash
keytool -genkeypair -v -keystore volume-power-pro.jks \\
  -keyalg RSA -keysize 2048 -validity 10000 \\
  -alias volume_power_key
\`\`\`
Store \`volume-power-pro.jks\` safely outside version control.

## 4. Build a Signed Release APK
In Android Studio:
1. Open **Build > Generate Signed App Bundle / APK...**
2. Choose **APK**
3. Select \`volume-power-pro.jks\`, enter passwords and key alias
4. Select **release** build variant and click **Create**

Or via Gradle CLI (with signing config configured in \`app/build.gradle.kts\`):
\`\`\`bash
./gradlew assembleRelease
\`\`\`
Output APK:
\`app/build/outputs/apk/release/app-release.apk\`

## 5. Run JVM Unit Tests
\`\`\`bash
./gradlew testDebugUnitTest
\`\`\`
`,
  },
];
