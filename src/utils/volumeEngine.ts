import {
  ButtonPressResult,
  HardwareButton,
  PermissionStatus,
  ScreenState,
  VolumeAction,
  VolumePowerSettings,
} from '../types/app';

export const DEFAULT_SETTINGS: VolumePowerSettings = {
  masterEnabled: true,
  screenOnWakeEnabled: true,
  screenOffLockEnabled: true,
  volumeUpAction: 'WAKE_SCREEN',
  volumeDownAction: 'LOCK_SCREEN',
  volumeUpDoublePressEnabled: true,
  volumeUpDoublePressAction: 'WAKE_SCREEN',
  volumeDownDoublePressEnabled: false,
  volumeDownDoublePressAction: 'LOCK_SCREEN',
  combinedChordEnabled: true,
  combinedChordAction: 'TOGGLE_SCREEN',
  doublePressWindowMs: 320,
  chordWindowMs: 180,
  autoStartOnBoot: true,
  preferredLockMethod: 'ACCESSIBILITY_GLOBAL',
  oemDeepSleepWakeHint: false,
  hapticFeedbackEnabled: true,
  preserveMediaVolumeOnMusic: true,
};

export const DEFAULT_PERMISSIONS: PermissionStatus = {
  accessibilityEnabled: true,
  deviceAdminEnabled: true,
  batteryUnrestricted: true,
  foregroundServiceAllowed: true,
  bootReceiverEnabled: true,
};

export const ACTION_LABELS: Record<VolumeAction, string> = {
  NONE: 'Do nothing (pass to system)',
  WAKE_SCREEN: 'Wake screen (supported APIs)',
  LOCK_SCREEN: 'Lock screen',
  TOGGLE_SCREEN: 'Toggle screen ON / OFF',
  MEDIA_VOLUME: 'Default system volume',
  FLASHLIGHT_HINT: 'Toggle torch shortcut',
};

export interface DetectorState {
  lastButton: HardwareButton | null;
  lastPressAtMs: number;
  pendingSingleButton: HardwareButton | null;
  pendingSingleAtMs: number;
}

export function createInitialDetectorState(): DetectorState {
  return {
    lastButton: null,
    lastPressAtMs: 0,
    pendingSingleButton: null,
    pendingSingleAtMs: 0,
  };
}

export function resolveEffectiveLockApi(
  settings: VolumePowerSettings,
  permissions: PermissionStatus
): { method: 'ACCESSIBILITY_GLOBAL' | 'DEVICE_ADMIN' | null; apiName: string; fallbackNote?: string } {
  if (settings.preferredLockMethod === 'ACCESSIBILITY_GLOBAL') {
    if (permissions.accessibilityEnabled) {
      return {
        method: 'ACCESSIBILITY_GLOBAL',
        apiName: 'AccessibilityService.performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN)',
      };
    }
    if (permissions.deviceAdminEnabled) {
      return {
        method: 'DEVICE_ADMIN',
        apiName: 'DevicePolicyManager.lockNow()',
        fallbackNote: 'Accessibility service is off; fell back to Device Admin.',
      };
    }
    return { method: null, apiName: 'None' };
  }

  if (permissions.deviceAdminEnabled) {
    return {
      method: 'DEVICE_ADMIN',
      apiName: 'DevicePolicyManager.lockNow()',
    };
  }
  if (permissions.accessibilityEnabled) {
    return {
      method: 'ACCESSIBILITY_GLOBAL',
      apiName: 'AccessibilityService.performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN)',
      fallbackNote: 'Device Admin is inactive; fell back to Accessibility global action.',
    };
  }
  return { method: null, apiName: 'None' };
}

export function executeVolumeAction(
  triggerLabel: string,
  action: VolumeAction,
  screenState: ScreenState,
  settings: VolumePowerSettings,
  permissions: PermissionStatus
): ButtonPressResult {
  if (!settings.masterEnabled) {
    return {
      triggerLabel,
      action,
      outcome: 'IGNORED',
      nextScreenState: screenState,
      apiUsed: 'System KeyEvent pass-through',
      detail: 'Master service is disabled. Hardware volume keys behave normally.',
    };
  }

  if (action === 'NONE' || action === 'MEDIA_VOLUME') {
    return {
      triggerLabel,
      action,
      outcome: 'IGNORED',
      nextScreenState: screenState,
      apiUsed: 'AudioManager (default)',
      detail: 'Event passed through to Android system volume controller.',
    };
  }

  if (action === 'FLASHLIGHT_HINT') {
    if (screenState === 'OFF' && !settings.oemDeepSleepWakeHint) {
      return {
        triggerLabel,
        action,
        outcome: 'LIMITED_BY_OS',
        nextScreenState: 'OFF',
        apiUsed: 'CameraManager.setTorchMode()',
        detail: 'When screen is off, standard Android apps may not receive volume key events.',
      };
    }
    return {
      triggerLabel,
      action,
      outcome: 'EXECUTED',
      nextScreenState: screenState,
      apiUsed: 'CameraManager.setTorchMode()',
      detail: 'Torch toggle dispatched while service received hardware key event.',
    };
  }

  const resolvedAction: 'LOCK_SCREEN' | 'WAKE_SCREEN' =
    action === 'TOGGLE_SCREEN'
      ? screenState === 'ON'
        ? 'LOCK_SCREEN'
        : 'WAKE_SCREEN'
      : action;

  if (resolvedAction === 'LOCK_SCREEN') {
    if (!settings.screenOffLockEnabled) {
      return {
        triggerLabel,
        action: resolvedAction,
        outcome: 'IGNORED',
        nextScreenState: screenState,
        apiUsed: 'Setting disabled',
        detail: 'Screen OFF control is turned off in dashboard settings.',
      };
    }
    if (screenState === 'OFF') {
      return {
        triggerLabel,
        action: resolvedAction,
        outcome: 'IGNORED',
        nextScreenState: 'OFF',
        apiUsed: 'No-op',
        detail: 'Display is already locked and turned off.',
      };
    }
    const lockApi = resolveEffectiveLockApi(settings, permissions);
    if (!lockApi.method) {
      return {
        triggerLabel,
        action: resolvedAction,
        outcome: 'PERMISSION_MISSING',
        nextScreenState: 'ON',
        apiUsed: 'Requires Accessibility or Device Admin',
        detail: 'Enable Accessibility Service or Device Administrator to lock without a power button.',
      };
    }
    return {
      triggerLabel,
      action: resolvedAction,
      outcome: 'EXECUTED',
      nextScreenState: 'OFF',
      apiUsed: lockApi.apiName,
      detail: lockApi.fallbackNote
        ? `Screen locked. ${lockApi.fallbackNote}`
        : 'Screen locked cleanly without invoking the physical power button.',
    };
  }

  // WAKE_SCREEN path — honestly reflects Android OS screen-off hardware key limitations.
  if (!settings.screenOnWakeEnabled) {
    return {
      triggerLabel,
      action: resolvedAction,
      outcome: 'IGNORED',
      nextScreenState: screenState,
      apiUsed: 'Setting disabled',
      detail: 'Screen ON control is turned off in dashboard settings.',
    };
  }

  if (screenState === 'ON') {
    return {
      triggerLabel,
      action: resolvedAction,
      outcome: 'EXECUTED',
      nextScreenState: 'ON',
      apiUsed: 'PowerManager.WakeLock (ACQUIRE_CAUSES_WAKEUP)',
      detail: 'Screen is already awake; wake lock timeout refreshed.',
    };
  }

  if (!permissions.accessibilityEnabled && !permissions.foregroundServiceAllowed) {
    return {
      triggerLabel,
      action: resolvedAction,
      outcome: 'PERMISSION_MISSING',
      nextScreenState: 'OFF',
      apiUsed: 'AccessibilityService / ForegroundService',
      detail: 'Background service permission is missing, so Android cannot listen for wake triggers.',
    };
  }

  if (!settings.oemDeepSleepWakeHint) {
    return {
      triggerLabel,
      action: resolvedAction,
      outcome: 'LIMITED_BY_OS',
      nextScreenState: 'OFF',
      apiUsed: 'Android Deep Sleep Key Policy',
      detail:
        'Blocked during deep sleep on standard Android 9+ builds. Enable OEM / partial-wake simulation or rely on lift-to-wake / double-tap-to-wake.',
    };
  }

  return {
    triggerLabel,
    action: resolvedAction,
    outcome: 'EXECUTED',
    nextScreenState: 'ON',
    apiUsed: 'PowerManager.WakeLock + ForegroundService (OEM Permitted)',
    detail:
      'Display woke via supported WakeLock API (works only on devices/states that still deliver key events while asleep).',
  };
}

export function detectHardwarePress(
  prevState: DetectorState,
  button: HardwareButton,
  nowMs: number,
  settings: VolumePowerSettings
): {
  nextState: DetectorState;
  immediateTrigger: { label: string; action: VolumeAction } | null;
} {
  const timeSinceLast = nowMs - prevState.lastPressAtMs;

  // 1. Check simultaneous / chord press (Volume Up + Volume Down)
  if (
    settings.combinedChordEnabled &&
    prevState.lastButton !== null &&
    prevState.lastButton !== button &&
    timeSinceLast >= 0 &&
    timeSinceLast <= settings.chordWindowMs
  ) {
    return {
      nextState: createInitialDetectorState(),
      immediateTrigger: {
        label: 'Volume Up + Volume Down',
        action: settings.combinedChordAction,
      },
    };
  }

  // 2. Check double press on same button
  const doubleEnabled =
    button === 'VOLUME_UP'
      ? settings.volumeUpDoublePressEnabled
      : settings.volumeDownDoublePressEnabled;
  const doubleAction =
    button === 'VOLUME_UP'
      ? settings.volumeUpDoublePressAction
      : settings.volumeDownDoublePressAction;

  if (
    doubleEnabled &&
    prevState.pendingSingleButton === button &&
    nowMs - prevState.pendingSingleAtMs >= 0 &&
    nowMs - prevState.pendingSingleAtMs <= settings.doublePressWindowMs
  ) {
    return {
      nextState: createInitialDetectorState(),
      immediateTrigger: {
        label: button === 'VOLUME_UP' ? 'Volume Up (Double Press)' : 'Volume Down (Double Press)',
        action: doubleAction,
      },
    };
  }

  // 3. Single press fallback (immediately returned when double-press not enabled on that key, otherwise queued)
  if (!doubleEnabled) {
    return {
      nextState: {
        lastButton: button,
        lastPressAtMs: nowMs,
        pendingSingleButton: null,
        pendingSingleAtMs: 0,
      },
      immediateTrigger: {
        label: button === 'VOLUME_UP' ? 'Volume Up (Single Press)' : 'Volume Down (Single Press)',
        action: button === 'VOLUME_UP' ? settings.volumeUpAction : settings.volumeDownAction,
      },
    };
  }

  return {
    nextState: {
      lastButton: button,
      lastPressAtMs: nowMs,
      pendingSingleButton: button,
      pendingSingleAtMs: nowMs,
    },
    immediateTrigger: null,
  };
}

export function evaluateReadiness(
  settings: VolumePowerSettings,
  permissions: PermissionStatus
): {
  canLockScreen: boolean;
  canWakeWhenPermitted: boolean;
  missingCritical: string[];
  recommendedWarnings: string[];
} {
  const missingCritical: string[] = [];
  const recommendedWarnings: string[] = [];

  if (!permissions.accessibilityEnabled && !permissions.deviceAdminEnabled) {
    missingCritical.push('Enable either Accessibility Service or Device Administrator to lock the screen.');
  }
  if (!permissions.accessibilityEnabled) {
    recommendedWarnings.push(
      'Accessibility Service is off — hardware Volume button interception cannot run without it.'
    );
  }
  if (!permissions.batteryUnrestricted) {
    recommendedWarnings.push(
      'Battery optimization is active — Android may stop the service shortly after screen lock.'
    );
  }
  if (settings.autoStartOnBoot && !permissions.bootReceiverEnabled) {
    recommendedWarnings.push(
      'Auto-start on boot is enabled in settings, but boot permission/OEM autostart is disabled.'
    );
  }

  return {
    canLockScreen: permissions.accessibilityEnabled || permissions.deviceAdminEnabled,
    canWakeWhenPermitted: permissions.accessibilityEnabled && permissions.foregroundServiceAllowed,
    missingCritical,
    recommendedWarnings,
  };
}
