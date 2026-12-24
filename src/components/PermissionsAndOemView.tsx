import { useState } from 'react';
import { Check, Info, Shield, Smartphone } from 'lucide-react';
import { OEM_COMPATIBILITY_LIST } from '../data/oemCompatibility';
import { PermissionStatus } from '../types/app';
import { ToggleSwitch } from './ToggleSwitch';

interface PermissionsAndOemViewProps {
  permissions: PermissionStatus;
  onUpdatePermissions: (patch: Partial<PermissionStatus>) => void;
}

const PERMISSION_ITEMS: Array<{
  key: keyof PermissionStatus;
  title: string;
  androidPerm: string;
  requiredLabel: string;
  usage: string;
  privacyNote: string;
}> = [
  {
    key: 'accessibilityEnabled',
    title: 'Accessibility Service',
    androidPerm: 'BIND_ACCESSIBILITY_SERVICE',
    requiredLabel: 'Primary (Required for key capture)',
    usage:
      'Receives Volume Up / Down hardware key events and executes performGlobalAction(GLOBAL_ACTION_LOCK_SCREEN) on Android 9+.',
    privacyNote: 'canRetrieveWindowContent is explicitly false — screen text is never read.',
  },
  {
    key: 'deviceAdminEnabled',
    title: 'Device Administrator',
    androidPerm: 'BIND_DEVICE_ADMIN (force-lock only)',
    requiredLabel: 'Optional fallback',
    usage:
      'Allows calling DevicePolicyManager.lockNow() if Accessibility screen locking is unavailable or revoked.',
    privacyNote: 'Only force-lock policy is declared. Cannot wipe data or change passwords.',
  },
  {
    key: 'batteryUnrestricted',
    title: 'Ignore Battery Optimization',
    androidPerm: 'REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
    requiredLabel: 'Recommended',
    usage:
      'Opens the system dialog asking Android Doze not to suspend the service shortly after screen lock.',
    privacyNote: 'User-confirmed system dialog only; zero hidden wake loops.',
  },
  {
    key: 'foregroundServiceAllowed',
    title: 'Foreground Service (Special Use)',
    androidPerm: 'FOREGROUND_SERVICE_SPECIAL_USE',
    requiredLabel: 'Optional (Aggressive OEMs)',
    usage:
      'Displays a quiet ongoing notification on Xiaomi, Oppo, Vivo, or OnePlus devices that aggressively kill background services.',
    privacyNote: 'Includes explicit Android 14+ subtype declaration in AndroidManifest.xml.',
  },
  {
    key: 'bootReceiverEnabled',
    title: 'Restore on Device Reboot',
    androidPerm: 'RECEIVE_BOOT_COMPLETED',
    requiredLabel: 'Auto-start support',
    usage:
      'Reads local DataStore settings after reboot and restarts the optional keep-alive helper if Auto-Start is enabled.',
    privacyNote: 'Runs once on boot and exits immediately.',
  },
];

export function PermissionsAndOemView({
  permissions,
  onUpdatePermissions,
}: PermissionsAndOemViewProps) {
  const [selectedOemId, setSelectedOemId] = useState<string>('samsung');
  const selectedOem =
    OEM_COMPATIBILITY_LIST.find((entry) => entry.id === selectedOemId) ?? OEM_COMPATIBILITY_LIST[0];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
          Permissions & Device Compatibility
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          VOLUME POWER PRO declares only the minimum Android permissions needed for hardware key
          shortcuts. No internet, location, storage, or personal data permissions exist.
        </p>
      </div>

      {/* Interactive Permission Setup List */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#0F766E]" />
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Permission Setup & Simulator State
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Toggles here update the Dashboard hardware tester immediately
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {PERMISSION_ITEMS.map((item) => {
            const active = permissions[item.key];
            return (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-start"
              >
                <div className="max-w-2xl space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <span className="text-xs text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs font-medium text-slate-500">{item.requiredLabel}</span>
                  </div>
                  <p className="font-mono text-[11px] text-slate-500">{item.androidPerm}</p>
                  <p className="pt-0.5 text-sm text-slate-600">{item.usage}</p>
                  <p className="text-xs text-[#0F766E]">{item.privacyNote}</p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="whitespace-nowrap text-xs font-medium text-slate-600">
                    {active ? 'Enabled' : 'Disabled'}
                  </span>
                  <ToggleSwitch
                    label={`Toggle ${item.title}`}
                    checked={active}
                    onChange={(checked) => onUpdatePermissions({ [item.key]: checked })}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Honest Android Platform Limitations */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5">
          <Info className="h-4 w-4 text-amber-700" />
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Honest Android Platform Limitations
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
                <th className="px-5 py-3 font-medium">Scenario</th>
                <th className="px-4 py-3 font-medium">Reliability</th>
                <th className="px-5 py-3 font-medium">Native Android Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs leading-relaxed">
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Lock Screen (Display ON → OFF)
                </td>
                <td className="px-4 py-3.5 font-medium text-[#0F766E]">Reliable (API 28+)</td>
                <td className="px-5 py-3.5 text-slate-600">
                  AccessibilityService calls GLOBAL_ACTION_LOCK_SCREEN without breaking fingerprint
                  or face unlock. Device Admin lockNow() is kept as fallback.
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Volume Shortcuts (Screen ON)
                </td>
                <td className="px-4 py-3.5 font-medium text-[#0F766E]">Supported</td>
                <td className="px-5 py-3.5 text-slate-600">
                  onKeyEvent intercepts Volume Up/Down presses when active. Media volume guard
                  passes keys through while music/video audio is playing.
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Wake Screen (Deep Doze / Screen OFF)
                </td>
                <td className="px-4 py-3.5 font-medium text-amber-700">OS / OEM Restricted</td>
                <td className="px-5 py-3.5 text-slate-600">
                  Standard unrooted Android apps are NOT guaranteed to receive volume key presses
                  when the screen is completely off. Pair with built-in Double-Tap to Wake, Lift to
                  Wake, or Fingerprint unlock.
                </td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  Android 13–15 Sideloaded APK
                </td>
                <td className="px-4 py-3.5 font-medium text-slate-700">Extra Step</td>
                <td className="px-5 py-3.5 text-slate-600">
                  Android blocks Accessibility on sideloaded APKs until the user opens App info →
                  three-dot menu → Allow restricted settings.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Manufacturer Compatibility & Battery Guide */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4.5 w-4.5 text-[#0F766E]" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Manufacturer Battery & Auto-Start Guide
          </h2>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* OEM Selector list */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-5">
            <div className="divide-y divide-slate-100">
              {OEM_COMPATIBILITY_LIST.map((entry) => {
                const selected = entry.id === selectedOem.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setSelectedOemId(entry.id)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F766E] ${
                      selected ? 'bg-[#F0FDFA]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          selected ? 'text-[#0F766E]' : 'text-slate-900'
                        }`}
                      >
                        {entry.manufacturer}
                      </p>
                      <p className="text-xs text-slate-500">
                        {entry.osSkin} · {entry.androidVersions}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-medium ${
                        entry.backgroundKillRisk === 'Low'
                          ? 'text-[#0F766E]'
                          : entry.backgroundKillRisk === 'Medium'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {entry.backgroundKillRisk} kill risk
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected OEM Detail */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                {selectedOem.manufacturer}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {selectedOem.osSkin}
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                {selectedOem.androidVersions}
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                Lock: {selectedOem.lockScreenSupport}
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                Screen-Off Wake: {selectedOem.screenOffVolumeWake}
              </p>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <h4 className="font-display text-xs font-semibold text-slate-800">
                  Battery Optimization Steps
                </h4>
                <ul className="mt-2 space-y-2">
                  {selectedOem.batterySteps.map((step) => (
                    <li key={step} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-display text-xs font-semibold text-slate-800">
                  Auto-Start & Reboot Persistence
                </h4>
                <ul className="mt-2 space-y-2">
                  {selectedOem.autoStartSteps.map((step) => (
                    <li key={step} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                <span className="font-semibold text-slate-800">Testing note: </span>
                {selectedOem.notes}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
