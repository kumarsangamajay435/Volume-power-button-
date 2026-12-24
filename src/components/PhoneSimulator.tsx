import { Flashlight, Lock, RotateCcw, Sun, Volume1, Volume2 } from 'lucide-react';
import {
  ButtonPressResult,
  HardwareButton,
  PermissionStatus,
  ScreenState,
  VolumePowerSettings,
} from '../types/app';
import { AppLogo } from './AppLogo';

interface PhoneSimulatorProps {
  screenState: ScreenState;
  torchOn: boolean;
  settings: VolumePowerSettings;
  permissions: PermissionStatus;
  lastResult: ButtonPressResult | null;
  activeKeyFeedback: HardwareButton | 'CHORD' | null;
  onHardwarePress: (button: HardwareButton) => void;
  onChordPress: () => void;
  onDirectWake: () => void;
  onDirectLock: () => void;
  onResetLog: () => void;
}

export function PhoneSimulator({
  screenState,
  torchOn,
  settings,
  permissions,
  lastResult,
  activeKeyFeedback,
  onHardwarePress,
  onChordPress,
  onDirectWake,
  onDirectLock,
  onResetLog,
}: PhoneSimulatorProps) {
  const isOn = screenState === 'ON';

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Realistic matte-black Android device frame with side-mounted hardware buttons */}
      <div className="relative flex items-center">
        {/* Left edge: subtle frame accent */}
        <div
          className="hardware-phone-shadow relative h-[392px] w-[216px] rounded-[34px] border-[6px] border-slate-900 bg-slate-950 p-[5px]"
          data-testid="phone-simulator"
          data-screen-state={screenState}
        >
          {/* Screen surface */}
          <div
            className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] transition-opacity duration-200 ${
              isOn ? 'bg-[#F8FAFC] text-slate-900' : 'bg-[#090D16] text-slate-400'
            }`}
          >
            {/* Camera punch-hole + minimal status bar */}
            <div className="relative flex items-center justify-between px-4 pt-3 text-[11px] font-medium tabular-nums">
              <span>9:41</span>
              <span
                className="h-3 w-3 rounded-full bg-slate-900 ring-1 ring-slate-700/60"
                aria-hidden="true"
              />
              <span>{permissions.batteryUnrestricted ? 'Unrestr.' : 'Opt.'}</span>
            </div>

            {/* Active Display View */}
            {isOn ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
                <AppLogo size={42} />
                <div>
                  <p className="font-display text-[13px] font-bold tracking-tight text-slate-900">
                    VOLUME POWER PRO
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {settings.masterEnabled ? 'Service active' : 'Service paused'}
                  </p>
                </div>

                <div className="mt-2 w-full border-t border-slate-200 pt-2.5 text-left text-[11px]">
                  <div className="flex items-center justify-between py-0.5 text-slate-600">
                    <span>Vol Up</span>
                    <span className="font-mono text-[10px] text-slate-900">
                      {settings.volumeUpDoublePressEnabled ? '2x Wake' : settings.volumeUpAction.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-0.5 text-slate-600">
                    <span>Vol Down</span>
                    <span className="font-mono text-[10px] text-slate-900">
                      {settings.volumeDownAction.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-0.5 text-slate-600">
                    <span>Up + Down</span>
                    <span className="font-mono text-[10px] text-slate-900">
                      {settings.combinedChordEnabled ? 'Toggle' : 'Off'}
                    </span>
                  </div>
                </div>

                {torchOn && (
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-700">
                    <Flashlight className="h-3.5 w-3.5" />
                    <span>Torch active</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-5 text-center">
                <Lock className="h-5 w-5 text-slate-500" />
                <p className="text-xs font-medium text-slate-300">Display locked</p>
                <p className="text-[11px] leading-relaxed text-slate-500">
                  {settings.oemDeepSleepWakeHint
                    ? 'WakeLock simulation ready for Volume Up.'
                    : 'Deep sleep active. Standard Android blocks volume wake.'}
                </p>
              </div>
            )}

            {/* Home gesture pill */}
            <div className="flex items-center justify-center pb-2.5">
              <div
                className={`h-1 w-20 rounded-full ${isOn ? 'bg-slate-900/20' : 'bg-white/15'}`}
              />
            </div>
          </div>

          {/* Right-edge tactile Volume Up button */}
          <button
            type="button"
            onClick={() => onHardwarePress('VOLUME_UP')}
            aria-label="Press physical Volume Up button"
            title="Volume Up"
            className={`absolute -right-[10px] top-[104px] h-[54px] w-[5px] cursor-pointer rounded-r-sm transition-transform duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
              activeKeyFeedback === 'VOLUME_UP' || activeKeyFeedback === 'CHORD'
                ? '-translate-x-[2px] bg-[#14B8A6]'
                : 'bg-slate-700 hover:bg-[#0F766E]'
            }`}
          />

          {/* Right-edge tactile Volume Down button */}
          <button
            type="button"
            onClick={() => onHardwarePress('VOLUME_DOWN')}
            aria-label="Press physical Volume Down button"
            title="Volume Down"
            className={`absolute -right-[10px] top-[168px] h-[54px] w-[5px] cursor-pointer rounded-r-sm transition-transform duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
              activeKeyFeedback === 'VOLUME_DOWN' || activeKeyFeedback === 'CHORD'
                ? '-translate-x-[2px] bg-[#14B8A6]'
                : 'bg-slate-700 hover:bg-[#0F766E]'
            }`}
          />

          {/* Damaged Power button marker (visually recessed) */}
          <div
            title="Physical Power Button (damaged / bypassed)"
            className="absolute -right-[7px] top-[248px] h-[34px] w-[2px] rounded-r-sm border border-dashed border-rose-400/70 bg-rose-500/20"
          />
        </div>
      </div>

      {/* Clear accessible hardware trigger buttons */}
      <div className="w-full max-w-[300px] space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onHardwarePress('VOLUME_UP')}
            className="flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-[#0F766E] hover:text-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <Volume2 className="h-3.5 w-3.5 shrink-0" />
            <span>Volume Up</span>
          </button>
          <button
            type="button"
            onClick={() => onHardwarePress('VOLUME_DOWN')}
            className="flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-[#0F766E] hover:text-[#0F766E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <Volume1 className="h-3.5 w-3.5 shrink-0" />
            <span>Volume Down</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onChordPress}
          className="flex min-h-[40px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          <span>Press Volume Up + Down Together</span>
        </button>

        <div className="flex items-center justify-between pt-1 text-xs">
          <button
            type="button"
            onClick={isOn ? onDirectLock : onDirectWake}
            className="inline-flex items-center gap-1 font-medium text-[#0F766E] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            {isOn ? <Lock className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            <span>{isOn ? 'Test Lock Now' : 'Wake Display (Reset)'}</span>
          </button>
          <button
            type="button"
            onClick={onResetLog}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear log</span>
          </button>
        </div>

        {lastResult && (
          <div
            data-testid="last-hardware-result"
            className="border-t border-slate-200 pt-2.5 text-left text-xs leading-relaxed"
          >
            <p className="font-medium text-slate-900">
              {lastResult.triggerLabel}
              <span className="mx-1.5 text-slate-300" aria-hidden="true">
                ·
              </span>
              <span
                className={
                  lastResult.outcome === 'EXECUTED'
                    ? 'text-[#0F766E]'
                    : lastResult.outcome === 'LIMITED_BY_OS'
                      ? 'text-amber-700'
                      : lastResult.outcome === 'PERMISSION_MISSING'
                        ? 'text-rose-700'
                        : 'text-slate-500'
                }
              >
                {lastResult.outcome.replace(/_/g, ' ')}
              </span>
            </p>
            <p className="mt-0.5 text-slate-600">{lastResult.detail}</p>
          </div>
        )}
      </div>
    </div>
  );
}
