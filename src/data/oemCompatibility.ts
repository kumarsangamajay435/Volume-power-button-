import { OemCompatibilityEntry } from '../types/app';

export const OEM_COMPATIBILITY_LIST: OemCompatibilityEntry[] = [
  {
    id: 'pixel',
    manufacturer: 'Google Pixel',
    osSkin: 'Pixel UI',
    androidVersions: 'Android 9 – 15',
    lockScreenSupport: 'Full',
    screenOffVolumeWake: 'Blocked by OS',
    backgroundKillRisk: 'Low',
    autoStartSteps: [
      'Enable Accessibility Service once; stock Android automatically rebinds it after reboot.',
      'Enable Double-Tap / Tap to Check Phone under Display > Lock Screen for reliable wake-up.',
    ],
    batterySteps: [
      'Settings > Apps > VOLUME POWER PRO > App battery usage > Unrestricted.',
    ],
    notes: 'Most predictable AccessibilityService lifecycle. Use Tap to Wake or Fingerprint alongside Volume Down lock.',
  },
  {
    id: 'samsung',
    manufacturer: 'Samsung',
    osSkin: 'One UI 3 – 7',
    androidVersions: 'Android 10 – 15',
    lockScreenSupport: 'Full',
    screenOffVolumeWake: 'Rare / Blocked',
    backgroundKillRisk: 'Medium',
    autoStartSteps: [
      'Settings > Device care > Battery > Background usage limits > Never sleeping apps > add VOLUME POWER PRO.',
      'Enable "Double tap to turn on screen" in Advanced Features > Motions and gestures.',
    ],
    batterySteps: [
      'Settings > Apps > VOLUME POWER PRO > Battery > Unrestricted.',
      'Disable "Remove permissions if app is unused" inside App info.',
    ],
    notes: 'One UI preserves Accessibility locks cleanly. If installing via APK, allow "Restricted settings" from App info menu first (Android 13+).',
  },
  {
    id: 'xiaomi',
    manufacturer: 'Xiaomi / Redmi / POCO',
    osSkin: 'HyperOS / MIUI 12–14',
    androidVersions: 'Android 9 – 15',
    lockScreenSupport: 'Full (Setup Required)',
    screenOffVolumeWake: 'Rare / Blocked',
    backgroundKillRisk: 'Very High',
    autoStartSteps: [
      'Security App > Permissions > Background Autostart > enable VOLUME POWER PRO.',
      'Open Recents view, long-press app card, and tap Lock icon to prevent memory sweeps.',
    ],
    batterySteps: [
      'App Info > Battery saver > No restrictions.',
      'Verify Accessibility Service remains enabled after your first reboot.',
    ],
    notes: 'MIUI/HyperOS aggressively kills background helpers unless BOTH Autostart and No Restrictions are enabled.',
  },
  {
    id: 'oneplus',
    manufacturer: 'OnePlus',
    osSkin: 'OxygenOS 11 – 15',
    androidVersions: 'Android 10 – 15',
    lockScreenSupport: 'Full (Setup Required)',
    screenOffVolumeWake: 'Rare / Blocked',
    backgroundKillRisk: 'High',
    autoStartSteps: [
      'Settings > Apps > App management > VOLUME POWER PRO > Battery usage > Allow auto launch.',
      'Lock the app inside the Recents switcher.',
    ],
    batterySteps: [
      'Settings > Battery > More settings > Optimize battery use > Don’t optimize.',
      'Enable "Allow background activity" inside App info.',
    ],
    notes: 'OxygenOS screen-off gestures (e.g., double-tap to wake) pair exceptionally well with Volume Down lock.',
  },
  {
    id: 'oppo-realme',
    manufacturer: 'Oppo / Realme',
    osSkin: 'ColorOS / Realme UI',
    androidVersions: 'Android 10 – 15',
    lockScreenSupport: 'Full (Setup Required)',
    screenOffVolumeWake: 'Blocked by OS',
    backgroundKillRisk: 'High',
    autoStartSteps: [
      'App info > Battery usage > turn on Allow background activity and Allow auto launch.',
      'Disable "Sleep standby optimization" in Battery > Advanced settings if service pauses overnight.',
    ],
    batterySteps: [
      'Settings > Apps > VOLUME POWER PRO > Battery > Don’t optimize.',
    ],
    notes: 'On Android 13–15 sideloaded APKs, open App info > 3-dot menu > Allow restricted settings before toggling Accessibility.',
  },
  {
    id: 'vivo',
    manufacturer: 'Vivo / iQOO',
    osSkin: 'Funtouch OS / OriginOS',
    androidVersions: 'Android 10 – 15',
    lockScreenSupport: 'Full (Setup Required)',
    screenOffVolumeWake: 'Rare / Blocked',
    backgroundKillRisk: 'Very High',
    autoStartSteps: [
      'iManager > App manager > Autostart > toggle VOLUME POWER PRO on.',
      'Settings > Battery > Background power consumption management > High background power usage.',
    ],
    batterySteps: [
      'App info > Battery > Unrestricted.',
    ],
    notes: 'Consider enabling the optional Device Admin fallback if Accessibility screen lock resets after OS updates.',
  },
  {
    id: 'motorola',
    manufacturer: 'Motorola',
    osSkin: 'My UX / Hello UI',
    androidVersions: 'Android 10 – 15',
    lockScreenSupport: 'Full',
    screenOffVolumeWake: 'Supported (Partial)',
    backgroundKillRisk: 'Low',
    autoStartSteps: [
      'Near-stock Android behavior; Accessibility Service typically stays bound across reboots.',
    ],
    batterySteps: [
      'App info > Battery > Unrestricted.',
    ],
    notes: 'Some Motorola models permit brief WakeLock recovery immediately after screen lock before deep Doze engages.',
  },
  {
    id: 'nothing',
    manufacturer: 'Nothing',
    osSkin: 'Nothing OS 1 – 3',
    androidVersions: 'Android 12 – 15',
    lockScreenSupport: 'Full',
    screenOffVolumeWake: 'Blocked by OS',
    backgroundKillRisk: 'Low',
    autoStartSteps: [
      'Keep Accessibility Service enabled; pair with Tap to Wake in Lock Screen settings.',
    ],
    batterySteps: [
      'App info > App battery usage > Unrestricted.',
    ],
    notes: 'Very clean Android lifecycle with minimal vendor restrictions beyond standard Android 13+ restricted-settings prompt.',
  },
];
