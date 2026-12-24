import { AlertTriangle, CheckCircle2, ChevronRight, Lock, Power, ShieldCheck } from 'lucide-react';
import {
  ButtonPressResult,
  HardwareButton,
  HardwareEventLogEntry,
  LockMethod,
  NavSection,
  PermissionStatus,
  ScreenState,
  VolumeAction,
  VolumePowerSettings,
} from '../types/app';
import { ACTION_LABELS, evaluateReadiness } from '../utils/volumeEngine';
import { PhoneSimulator } from './PhoneSimulator';
import { ToggleSwitch } from './ToggleSwitch';

interface DashboardViewProps {
  settings: VolumePowerSettings;
  permissions: PermissionStatus;
  screenState: ScreenState;
  torchOn: boolean;
  eventLog: HardwareEventLogEntry[];
  lastResult: ButtonPressResult | null;
  activeKeyFeedback: HardwareButton | 'CHORD' | null;
  onUpdateSettings: (patch: Partial<VolumePowerSettings>) => void;
  onHardwarePress: (button: HardwareButton) => void;
  onChordPress: () => void;
  onDirectWake: () => void;
  onDirectLock: () => void;
  onClearLog: () => void;
  onNavigate: (section: NavSection) => void;
}

const ACTION_OPTIONS: VolumeAction[] = [
  'WAKE_SCREEN',
  'LOCK_SCREEN',
  'TOGGLE_SCREEN',
  'FLASHLIGHT_HINT',
  'MEDIA_VOLUME',
  'NONE',
];

export function DashboardView({
  settings,
  permissions,
  screenState,
  torchOn,
  eventLog,
  lastResult,
  activeKeyFeedback,
  onUpdateSettings,
  onHardwarePress,
  onChordPress,
  onDirectWake,
  onDirectLock,
  onClearLog,
  onNavigate,
}: DashboardViewProps) {
  const readiness = evaluateReadiness(settings, permissions);

  return (
    <div className="space-y-8">
      {/* Compact heading strip */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
            Hardware Control Dashboard
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Configure Volume Up, Volume Down, and combined shortcuts. Settings sync directly into{' '}
            <span className="font-mono text-xs text-slate-800">AppSettings.kt</span> when you export
            the Android Studio project.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span>Kotlin · Jetpack Compose</span>
          <span aria-hidden="true">·</span>
          <span>Android 9 – 15</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-800">Local DataStore only</span>
        </div>
      </div>

      {/* Main 2-column balanced layout: Left configuration controls / Right live hardware tester */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          {/* Master Service Switch */}
          <section
            aria-label="Master service control"
            className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  settings.masterEnabled
                    ? 'bg-[#F0FDFA] text-[#0F766E]'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Power className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Master Service
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {settings.masterEnabled
                    ? 'Active — Volume keys route through VolumeAccessibilityService when permitted.'
                    : 'Paused — Volume keys control standard Android audio volume.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 self-end sm:self-center">
              <span className="text-xs font-medium text-slate-600">
                {settings.masterEnabled ? 'Enabled' : 'Disabled'}
              </span>
              <ToggleSwitch
                id="master-service-switch"
                label="Toggle Master Service"
                checked={settings.masterEnabled}
                onChange={(checked) => onUpdateSettings({ masterEnabled: checked })}
              />
            </div>
          </section>

          {/* Readiness alerts if critical permission missing */}
          {readiness.missingCritical.length > 0 && (
            <div
              role="alert"
              className="flex items-start justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-900"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                <p>{readiness.missingCritical[0]}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('permissions')}
                className="shrink-0 whitespace-nowrap text-xs font-semibold text-rose-800 underline hover:text-rose-950"
              >
                Fix permissions
              </button>
            </div>
          )}

          {/* Screen ON / OFF & Auto-Start controls */}
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Screen Controls & Startup
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <label htmlFor="screen-on-switch" className="text-sm font-medium text-slate-900">
                    Screen ON wake-up attempts
                  </label>
                  <p className="text-xs text-slate-500">
                    Uses supported PowerManager.WakeLock APIs where Android delivers key events.
                  </p>
                </div>
                <ToggleSwitch
                  id="screen-on-switch"
                  label="Toggle Screen ON setting"
                  checked={settings.screenOnWakeEnabled}
                  onChange={(checked) => onUpdateSettings({ screenOnWakeEnabled: checked })}
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <label htmlFor="screen-off-switch" className="text-sm font-medium text-slate-900">
                    Screen OFF lock shortcut
                  </label>
                  <p className="text-xs text-slate-500">
                    Calls GLOBAL_ACTION_LOCK_SCREEN (Android 9+) or Device Admin lockNow().
                  </p>
                </div>
                <ToggleSwitch
                  id="screen-off-switch"
                  label="Toggle Screen OFF setting"
                  checked={settings.screenOffLockEnabled}
                  onChange={(checked) => onUpdateSettings({ screenOffLockEnabled: checked })}
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <label htmlFor="oem-wake-switch" className="text-sm font-medium text-slate-900">
                    Simulate OEM screen-off key delivery
                  </label>
                  <p className="text-xs text-slate-500">
                    Off by default to reflect standard Android deep-sleep blocking honestly.
                  </p>
                </div>
                <ToggleSwitch
                  id="oem-wake-switch"
                  label="Toggle OEM screen-off wake simulation"
                  checked={settings.oemDeepSleepWakeHint}
                  onChange={(checked) => onUpdateSettings({ oemDeepSleepWakeHint: checked })}
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <label htmlFor="boot-autostart-switch" className="text-sm font-medium text-slate-900">
                    Auto-start after device reboot
                  </label>
                  <p className="text-xs text-slate-500">
                    Restores settings and optional keep-alive helper via BootCompletedReceiver.
                  </p>
                </div>
                <ToggleSwitch
                  id="boot-autostart-switch"
                  label="Toggle auto-start after reboot"
                  checked={settings.autoStartOnBoot}
                  onChange={(checked) => onUpdateSettings({ autoStartOnBoot: checked })}
                />
              </div>
            </div>
          </section>

          {/* Hardware Button Mapping */}
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Volume Button Configuration
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                Double-press window {settings.doublePressWindowMs} ms · Chord window{' '}
                {settings.chordWindowMs} ms
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {/* Volume Up */}
              <div className="grid grid-cols-1 items-center gap-3 px-5 py-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label htmlFor="vol-up-select" className="text-sm font-medium text-slate-900">
                    Volume Up (Single Press)
                  </label>
                  <p className="text-xs text-slate-500">Primary wake or shortcut key</p>
                </div>
                <div className="sm:col-span-7">
                  <select
                    id="vol-up-select"
                    value={settings.volumeUpAction}
                    onChange={(e) =>
                      onUpdateSettings({ volumeUpAction: e.target.value as VolumeAction })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    {ACTION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {ACTION_LABELS[opt]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Volume Up Double Press */}
              <div className="grid grid-cols-1 items-center gap-3 px-5 py-4 sm:grid-cols-12">
                <div className="flex items-center justify-between gap-3 sm:col-span-5">
                  <div>
                    <label htmlFor="vol-up-double-switch" className="text-sm font-medium text-slate-900">
                      Volume Up (Double Press)
                    </label>
                    <p className="text-xs text-slate-500">Helps avoid accidental presses</p>
                  </div>
                  <ToggleSwitch
                    id="vol-up-double-switch"
                    label="Enable Volume Up double press"
                    checked={settings.volumeUpDoublePressEnabled}
                    onChange={(checked) =>
                      onUpdateSettings({ volumeUpDoublePressEnabled: checked })
                    }
                  />
                </div>
                <div className="sm:col-span-7">
                  <select
                    aria-label="Volume Up double press action"
                    disabled={!settings.volumeUpDoublePressEnabled}
                    value={settings.volumeUpDoublePressAction}
                    onChange={(e) =>
                      onUpdateSettings({
                        volumeUpDoublePressAction: e.target.value as VolumeAction,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    {ACTION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {ACTION_LABELS[opt]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Volume Down */}
              <div className="grid grid-cols-1 items-center gap-3 px-5 py-4 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label htmlFor="vol-down-select" className="text-sm font-medium text-slate-900">
                    Volume Down (Single Press)
                  </label>
                  <p className="text-xs text-slate-500">Lock display without power button</p>
                </div>
                <div className="sm:col-span-7">
                  <select
                    id="vol-down-select"
                    value={settings.volumeDownAction}
                    onChange={(e) =>
                      onUpdateSettings({ volumeDownAction: e.target.value as VolumeAction })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    {ACTION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {ACTION_LABELS[opt]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Combined Button Chord */}
              <div className="grid grid-cols-1 items-center gap-3 px-5 py-4 sm:grid-cols-12">
                <div className="flex items-center justify-between gap-3 sm:col-span-5">
                  <div>
                    <label htmlFor="chord-switch" className="text-sm font-medium text-slate-900">
                      Volume Up + Down Combo
                    </label>
                    <p className="text-xs text-slate-500">Simultaneous press shortcut</p>
                  </div>
                  <ToggleSwitch
                    id="chord-switch"
                    label="Enable Volume Up plus Volume Down combination"
                    checked={settings.combinedChordEnabled}
                    onChange={(checked) => onUpdateSettings({ combinedChordEnabled: checked })}
                  />
                </div>
                <div className="sm:col-span-7">
                  <select
                    aria-label="Combined Volume Up and Down action"
                    disabled={!settings.combinedChordEnabled}
                    value={settings.combinedChordAction}
                    onChange={(e) =>
                      onUpdateSettings({ combinedChordAction: e.target.value as VolumeAction })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    {ACTION_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {ACTION_LABELS[opt]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Preferred Lock Method + Timing sliders */}
              <div className="grid grid-cols-1 gap-5 px-5 py-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="lock-method-select" className="text-xs font-medium text-slate-700">
                    Preferred Screen Lock API
                  </label>
                  <select
                    id="lock-method-select"
                    value={settings.preferredLockMethod}
                    onChange={(e) =>
                      onUpdateSettings({ preferredLockMethod: e.target.value as LockMethod })
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                  >
                    <option value="ACCESSIBILITY_GLOBAL">
                      AccessibilityService (GLOBAL_ACTION_LOCK_SCREEN)
                    </option>
                    <option value="DEVICE_ADMIN">DevicePolicyManager.lockNow()</option>
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="double-window-slider" className="font-medium text-slate-700">
                      Double-Press Detection Window
                    </label>
                    <span className="font-mono tabular-nums text-slate-900">
                      {settings.doublePressWindowMs} ms
                    </span>
                  </div>
                  <input
                    id="double-window-slider"
                    type="range"
                    min={200}
                    max={600}
                    step={20}
                    value={settings.doublePressWindowMs}
                    onChange={(e) =>
                      onUpdateSettings({ doublePressWindowMs: Number(e.target.value) })
                    }
                    className="mt-3 w-full accent-[#0F766E]"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Compact Permissions Status Row */}
          <section className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Android Permission Readiness
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('permissions')}
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#0F766E] hover:underline"
              >
                <span>Configure & OEM Guide</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Accessibility Service</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  {permissions.accessibilityEnabled ? (
                    <CheckCircle2 className="h-4 w-4 text-[#0F766E]" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-rose-600" />
                  )}
                  <span>{permissions.accessibilityEnabled ? 'Enabled' : 'Required'}</span>
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Device Admin</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  {permissions.deviceAdminEnabled ? (
                    <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
                  ) : (
                    <Lock className="h-4 w-4 text-slate-400" />
                  )}
                  <span>{permissions.deviceAdminEnabled ? 'Active' : 'Optional'}</span>
                </p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-xs text-slate-500">Battery Optimization</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  {permissions.batteryUnrestricted ? (
                    <CheckCircle2 className="h-4 w-4 text-[#0F766E]" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  )}
                  <span>{permissions.batteryUnrestricted ? 'Unrestricted' : 'Optimized'}</span>
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right sticky column: Interactive Physical Hardware Preview */}
        <aside className="rounded-xl border border-slate-200 bg-white p-6 lg:sticky lg:top-6 lg:col-span-5 xl:col-span-4">
          <div className="mb-5 text-center">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Interactive Button Tester
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Click the side buttons or triggers below. Double-tap Volume Up within{' '}
              <span className="tabular-nums">{settings.doublePressWindowMs} ms</span>.
            </p>
          </div>
          <PhoneSimulator
            screenState={screenState}
            torchOn={torchOn}
            settings={settings}
            permissions={permissions}
            lastResult={lastResult}
            activeKeyFeedback={activeKeyFeedback}
            onHardwarePress={onHardwarePress}
            onChordPress={onChordPress}
            onDirectWake={onDirectWake}
            onDirectLock={onDirectLock}
            onResetLog={onClearLog}
          />
        </aside>
      </div>

      {/* Hardware Event Log Table */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Simulated Key Event Log
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {eventLog.length} {eventLog.length === 1 ? 'event' : 'events'} recorded
          </span>
        </div>

        {eventLog.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">No button presses recorded yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Press Volume Up, Volume Down, or Up + Down in the tester to inspect the exact Android API path.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-slate-500">
                  <th className="px-5 py-2.5 font-medium">Time</th>
                  <th className="px-4 py-2.5 font-medium">Trigger</th>
                  <th className="px-4 py-2.5 font-medium">Screen</th>
                  <th className="px-4 py-2.5 font-medium">Android API</th>
                  <th className="px-5 py-2.5 font-medium">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {eventLog.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-2.5 font-mono tabular-nums text-slate-500">
                      {entry.timestamp}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{entry.triggerLabel}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-600">
                      {entry.screenBefore} → {entry.screenAfter}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600">
                      {entry.apiUsed}
                    </td>
                    <td
                      className={`px-5 py-2.5 font-medium ${
                        entry.outcome === 'EXECUTED'
                          ? 'text-[#0F766E]'
                          : entry.outcome === 'LIMITED_BY_OS'
                            ? 'text-amber-700'
                            : entry.outcome === 'PERMISSION_MISSING'
                              ? 'text-rose-700'
                              : 'text-slate-500'
                      }`}
                    >
                      {entry.outcome.replace(/_/g, ' ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quiet About & Privacy Strip */}
      <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center">
        <p>
          <span className="font-semibold text-slate-700">About VOLUME POWER PRO:</span> Zero
          internet permission, no analytics, local DataStore storage only.
        </p>
        <p>Version 1.0.0 · Hardware testing requires building the native Android APK.</p>
      </footer>
    </div>
  );
}
