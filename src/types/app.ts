export type VolumeAction =
  | 'NONE'
  | 'WAKE_SCREEN'
  | 'LOCK_SCREEN'
  | 'TOGGLE_SCREEN'
  | 'MEDIA_VOLUME'
  | 'FLASHLIGHT_HINT';

export type LockMethod = 'ACCESSIBILITY_GLOBAL' | 'DEVICE_ADMIN';

export type HardwareButton = 'VOLUME_UP' | 'VOLUME_DOWN';

export type ScreenState = 'ON' | 'OFF';

export type NavSection = 'dashboard' | 'permissions' | 'project' | 'build';

export interface PermissionStatus {
  accessibilityEnabled: boolean;
  deviceAdminEnabled: boolean;
  batteryUnrestricted: boolean;
  foregroundServiceAllowed: boolean;
  bootReceiverEnabled: boolean;
}

export interface VolumePowerSettings {
  masterEnabled: boolean;
  screenOnWakeEnabled: boolean;
  screenOffLockEnabled: boolean;
  volumeUpAction: VolumeAction;
  volumeDownAction: VolumeAction;
  volumeUpDoublePressEnabled: boolean;
  volumeUpDoublePressAction: VolumeAction;
  volumeDownDoublePressEnabled: boolean;
  volumeDownDoublePressAction: VolumeAction;
  combinedChordEnabled: boolean;
  combinedChordAction: VolumeAction;
  doublePressWindowMs: number;
  chordWindowMs: number;
  autoStartOnBoot: boolean;
  preferredLockMethod: LockMethod;
  oemDeepSleepWakeHint: boolean;
  hapticFeedbackEnabled: boolean;
  preserveMediaVolumeOnMusic: boolean;
}

export interface ButtonPressResult {
  triggerLabel: string;
  action: VolumeAction;
  outcome: 'EXECUTED' | 'IGNORED' | 'LIMITED_BY_OS' | 'PERMISSION_MISSING';
  nextScreenState: ScreenState;
  apiUsed: string;
  detail: string;
}

export interface HardwareEventLogEntry {
  id: string;
  timestamp: string;
  button: string;
  triggerLabel: string;
  action: VolumeAction;
  outcome: ButtonPressResult['outcome'];
  apiUsed: string;
  detail: string;
  screenBefore: ScreenState;
  screenAfter: ScreenState;
}

export interface OemCompatibilityEntry {
  id: string;
  manufacturer: string;
  osSkin: string;
  androidVersions: string;
  lockScreenSupport: 'Full' | 'Full (Setup Required)' | 'Partial';
  screenOffVolumeWake: 'Supported (Partial)' | 'Rare / Blocked' | 'Blocked by OS';
  backgroundKillRisk: 'Low' | 'Medium' | 'High' | 'Very High';
  autoStartSteps: string[];
  batterySteps: string[];
  notes: string;
}

export type ProjectFileCategory = 'gradle' | 'manifest' | 'kotlin' | 'compose' | 'resources' | 'tests' | 'docs';

export interface AndroidProjectFile {
  path: string;
  name: string;
  category: ProjectFileCategory;
  language: 'kotlin' | 'xml' | 'toml' | 'properties' | 'markdown' | 'proguard' | 'yaml' | 'text';
  description: string;
  content: string;
}
