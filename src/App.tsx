import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Code2,
  Download,
  Hammer,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AppLogo } from './components/AppLogo';
import { BuildGuideView } from './components/BuildGuideView';
import { DashboardView } from './components/DashboardView';
import { PermissionsAndOemView } from './components/PermissionsAndOemView';
import { ProjectExplorerView } from './components/ProjectExplorerView';
import { buildAndroidProjectFiles } from './data/androidProject';
import {
  ButtonPressResult,
  HardwareButton,
  HardwareEventLogEntry,
  NavSection,
  PermissionStatus,
  ScreenState,
  VolumeAction,
  VolumePowerSettings,
} from './types/app';
import {
  DEFAULT_PERMISSIONS,
  DEFAULT_SETTINGS,
  createInitialDetectorState,
  detectHardwarePress,
  executeVolumeAction,
} from './utils/volumeEngine';
import { triggerZipDownload } from './utils/zipBuilder';

const STORAGE_SETTINGS_KEY = 'volume_power_pro_settings_v1';
const STORAGE_PERMS_KEY = 'volume_power_pro_permissions_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'permissions', label: 'Permissions & OEM', icon: ShieldCheck },
  { id: 'project', label: 'Android Project', icon: Code2 },
  { id: 'build', label: 'Build Guide', icon: Hammer },
];

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settings, setSettings] = useState<VolumePowerSettings>(() =>
    loadStoredJson(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS)
  );
  const [permissions, setPermissions] = useState<PermissionStatus>(() =>
    loadStoredJson(STORAGE_PERMS_KEY, DEFAULT_PERMISSIONS)
  );

  const [screenState, setScreenState] = useState<ScreenState>('ON');
  const [torchOn, setTorchOn] = useState(false);
  const [eventLog, setEventLog] = useState<HardwareEventLogEntry[]>([]);
  const [lastResult, setLastResult] = useState<ButtonPressResult | null>(null);
  const [activeKeyFeedback, setActiveKeyFeedback] = useState<HardwareButton | 'CHORD' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const detectorRef = useRef(createInitialDetectorState());
  const pendingTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const screenStateRef = useRef<ScreenState>(screenState);
  const settingsRef = useRef<VolumePowerSettings>(settings);
  const permissionsRef = useRef<PermissionStatus>(permissions);

  useEffect(() => {
    screenStateRef.current = screenState;
  }, [screenState]);

  useEffect(() => {
    settingsRef.current = settings;
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [settings]);

  useEffect(() => {
    permissionsRef.current = permissions;
    try {
      localStorage.setItem(STORAGE_PERMS_KEY, JSON.stringify(permissions));
    } catch {
      // Ignore storage errors
    }
  }, [permissions]);

  useEffect(() => {
    return () => {
      if (pendingTimerRef.current !== null) window.clearTimeout(pendingTimerRef.current);
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const flashKey = useCallback((key: HardwareButton | 'CHORD') => {
    setActiveKeyFeedback(key);
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setActiveKeyFeedback(null), 220);
  }, []);

  const runActionAndRecord = useCallback(
    (buttonLabel: string, triggerLabel: string, action: VolumeAction) => {
      const before = screenStateRef.current;
      const result = executeVolumeAction(
        triggerLabel,
        action,
        before,
        settingsRef.current,
        permissionsRef.current
      );

      if (result.outcome === 'EXECUTED' && action === 'FLASHLIGHT_HINT') {
        setTorchOn((prev) => !prev);
      }

      setScreenState(result.nextScreenState);
      setLastResult(result);

      const now = new Date();
      const timestamp = now.toTimeString().slice(0, 8);
      const entry: HardwareEventLogEntry = {
        id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp,
        button: buttonLabel,
        triggerLabel: result.triggerLabel,
        action: result.action,
        outcome: result.outcome,
        apiUsed: result.apiUsed,
        detail: result.detail,
        screenBefore: before,
        screenAfter: result.nextScreenState,
      };
      setEventLog((prev) => [entry, ...prev].slice(0, 20));
    },
    []
  );

  const handleHardwarePress = useCallback(
    (button: HardwareButton) => {
      flashKey(button);
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }

      const currentSettings = settingsRef.current;
      const detection = detectHardwarePress(
        detectorRef.current,
        button,
        performance.now(),
        currentSettings
      );
      detectorRef.current = detection.nextState;

      if (detection.immediateTrigger) {
        runActionAndRecord(
          button === 'VOLUME_UP' ? 'Vol Up' : 'Vol Down',
          detection.immediateTrigger.label,
          detection.immediateTrigger.action
        );
        return;
      }

      // Queue single-press fallback after double-press window expires
      const fallbackAction =
        button === 'VOLUME_UP' ? currentSettings.volumeUpAction : currentSettings.volumeDownAction;
      const label = button === 'VOLUME_UP' ? 'Volume Up (Single Press)' : 'Volume Down (Single Press)';

      pendingTimerRef.current = window.setTimeout(() => {
        detectorRef.current = createInitialDetectorState();
        pendingTimerRef.current = null;
        runActionAndRecord(button === 'VOLUME_UP' ? 'Vol Up' : 'Vol Down', label, fallbackAction);
      }, currentSettings.doublePressWindowMs);
    },
    [flashKey, runActionAndRecord]
  );

  const handleChordPress = useCallback(() => {
    flashKey('CHORD');
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    detectorRef.current = createInitialDetectorState();

    const currentSettings = settingsRef.current;
    if (!currentSettings.combinedChordEnabled) {
      runActionAndRecord('Up + Down', 'Volume Up + Volume Down', 'NONE');
      return;
    }
    runActionAndRecord('Up + Down', 'Volume Up + Volume Down', currentSettings.combinedChordAction);
  }, [flashKey, runActionAndRecord]);

  const handleDirectLock = useCallback(() => {
    runActionAndRecord('Test Button', 'Dashboard Test Lock', 'LOCK_SCREEN');
  }, [runActionAndRecord]);

  const handleDirectWake = useCallback(() => {
    setScreenState('ON');
    const now = new Date();
    const entry: HardwareEventLogEntry = {
      id: `${now.getTime()}-reset`,
      timestamp: now.toTimeString().slice(0, 8),
      button: 'Display',
      triggerLabel: 'Simulator Wake Reset',
      action: 'WAKE_SCREEN',
      outcome: 'EXECUTED',
      apiUsed: 'Simulator manual reset',
      detail: 'Returned handset display to ON state so you can test locking again.',
      screenBefore: 'OFF',
      screenAfter: 'ON',
    };
    setLastResult({
      triggerLabel: entry.triggerLabel,
      action: entry.action,
      outcome: entry.outcome,
      nextScreenState: 'ON',
      apiUsed: entry.apiUsed,
      detail: entry.detail,
    });
    setEventLog((prev) => [entry, ...prev].slice(0, 20));
  }, []);

  const projectFiles = useMemo(() => buildAndroidProjectFiles(settings), [settings]);

  const handleDownloadZip = useCallback(() => {
    triggerZipDownload(
      'VolumePowerPro-AndroidStudio.zip',
      projectFiles.map((file) => ({ path: file.path, content: file.content }))
    );
    showToast(`Exported ${projectFiles.length} Android Studio files as ZIP.`);
  }, [projectFiles, showToast]);

  const activeNavLabel = NAV_ITEMS.find((item) => item.id === activeNav)?.label ?? 'Dashboard';

  return (
    <div className="flex min-h-screen bg-[#F4F6F8] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[248px] lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-5">
          <AppLogo size={30} />
          <span className="font-display whitespace-nowrap text-sm font-bold tracking-tight text-slate-900">
            VOLUME POWER PRO
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                  active
                    ? 'bg-[#F0FDFA] text-[#0F766E]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-800">Native Android Deliverable</p>
          <p className="mt-1 leading-relaxed">
            Kotlin 2.0 · Jetpack Compose · MVVM · DataStore · minSdk 28 · targetSdk 35
          </p>
          <p className="mt-2 tabular-nums text-slate-400">
            {projectFiles.length} project files bundled
          </p>
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <div className="flex items-center gap-2.5">
                <AppLogo size={26} />
                <span className="font-display text-xs font-bold tracking-tight text-slate-900">
                  VOLUME POWER PRO
                </span>
              </div>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active ? 'bg-[#F0FDFA] text-[#0F766E]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden truncate font-display font-semibold text-slate-500 sm:inline">
                VOLUME POWER PRO
              </span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-display font-semibold text-slate-900">
                {activeNavLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadZip}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0D625B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Project ZIP</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeNav === 'dashboard' && (
            <DashboardView
              settings={settings}
              permissions={permissions}
              screenState={screenState}
              torchOn={torchOn}
              eventLog={eventLog}
              lastResult={lastResult}
              activeKeyFeedback={activeKeyFeedback}
              onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
              onHardwarePress={handleHardwarePress}
              onChordPress={handleChordPress}
              onDirectWake={handleDirectWake}
              onDirectLock={handleDirectLock}
              onClearLog={() => {
                setEventLog([]);
                setLastResult(null);
              }}
              onNavigate={setActiveNav}
            />
          )}

          {activeNav === 'permissions' && (
            <PermissionsAndOemView
              permissions={permissions}
              onUpdatePermissions={(patch) => setPermissions((prev) => ({ ...prev, ...patch }))}
            />
          )}

          {activeNav === 'project' && (
            <ProjectExplorerView files={projectFiles} onNotify={showToast} />
          )}

          {activeNav === 'build' && <BuildGuideView onNotify={showToast} />}
        </main>
      </div>

      {/* Transient non-blocking feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg bg-[#0F172A] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
