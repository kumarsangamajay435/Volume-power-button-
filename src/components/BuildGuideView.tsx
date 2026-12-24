import { useState } from 'react';
import { Check, CloudUpload, Copy, Info, Lock, ShieldCheck, Terminal } from 'lucide-react';

interface BuildGuideViewProps {
  onNotify: (msg: string) => void;
}

export function BuildGuideView({ onNotify }: BuildGuideViewProps) {
  const [buildVariant, setBuildVariant] = useState<'cloud' | 'debug' | 'release'>('cloud');
  const [keystoreFile, setKeystoreFile] = useState('volume-power-pro.jks');
  const [keyAlias, setKeyAlias] = useState('volume_power_key');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify('Command copied to clipboard.');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify('Clipboard unavailable in this browser context.');
    }
  };

  const debugBuildCmd = `cd VolumePowerPro\n./gradlew clean testDebugUnitTest assembleDebug`;
  const adbInstallCmd = `adb install -r app/build/outputs/apk/debug/app-debug.apk`;
  const keystoreCmd = `keytool -genkeypair -v -keystore ${keystoreFile || 'volume-power-pro.jks'} \\\n  -keyalg RSA -keysize 2048 -validity 10000 \\\n  -alias ${keyAlias || 'volume_power_key'}`;
  const releaseBuildCmd = `cd VolumePowerPro\n./gradlew clean assembleRelease`;
  const workflowSnippet = `name: Build Installable Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'
      - uses: android-actions/setup-android@v3
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.10.2'
      - run: gradle testDebugUnitTest assembleDebug --no-daemon
      - uses: actions/upload-artifact@v4
        with:
          name: VolumePowerPro-Debug-APK
          path: app/build/outputs/apk/debug/app-debug.apk`;

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
          APK Build Instructions & Privacy
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          This web environment exports source code (not a pre-compiled binary). Use the bundled
          cloud APK workflow below — or Android Studio — to produce a real installable{' '}
          <span className="font-mono text-xs text-slate-800">.apk</span> file.
        </p>
      </div>

      {/* Honest explanation notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p className="leading-relaxed">
          <strong>Why isn’t the download button already an .apk?</strong> Compiling an installable
          Android APK requires the Android SDK, Gradle, and Java 17, which cannot run inside a
          browser web app. Your downloaded ZIP now includes a ready-made{' '}
          <span className="font-mono text-xs">.github/workflows/build-apk.yml</span> so you can
          build the real APK for free in the cloud without installing Android Studio.
        </p>
      </div>

      {/* Build mode segmented control */}
      <div className="inline-flex flex-wrap rounded-lg bg-slate-200/70 p-1" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={buildVariant === 'cloud'}
          onClick={() => setBuildVariant('cloud')}
          className={`whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
            buildVariant === 'cloud'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Cloud APK (No Android Studio)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={buildVariant === 'debug'}
          onClick={() => setBuildVariant('debug')}
          className={`whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
            buildVariant === 'debug'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Debug APK (Local)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={buildVariant === 'release'}
          onClick={() => setBuildVariant('release')}
          className={`whitespace-nowrap rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
            buildVariant === 'release'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Release APK (Signed)
        </button>
      </div>

      {buildVariant === 'cloud' && (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <CloudUpload className="h-4.5 w-4.5 text-[#0F766E]" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Get an Installable Android APK in 3 Minutes (Free)
              </h2>
            </div>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700">
              <li>
                Click <strong>Download Project ZIP</strong> in the top-right corner and extract the{' '}
                <span className="font-mono text-xs text-slate-900">VolumePowerPro</span> folder.
              </li>
              <li>
                Create a free repository on <strong>github.com</strong> and upload the files inside{' '}
                <span className="font-mono text-xs text-slate-900">VolumePowerPro/</span> (make sure
                the <span className="font-mono text-xs text-slate-900">.github/workflows/build-apk.yml</span>{' '}
                file is uploaded too).
              </li>
              <li>
                Open the repository’s <strong>Actions</strong> tab. GitHub automatically runs{' '}
                <em>Build Installable Android APK</em> using Gradle 8.10.2 and Android SDK 35.
              </li>
              <li>
                When the green check finishes (~2–3 minutes), click the workflow run and download{' '}
                <strong>VolumePowerPro-Debug-APK</strong> under <em>Artifacts</em>.
              </li>
              <li>
                Unzip to get <span className="font-mono text-xs text-slate-900">app-debug.apk</span>,
                transfer it to your Android 9+ phone, tap to install, and enable{' '}
                <em>Allow restricted settings</em> in App info before turning on Accessibility.
              </li>
            </ol>
          </section>

          <CommandCard
            title="Bundled Workflow: .github/workflows/build-apk.yml"
            subtitle="Already included inside your downloaded ZIP — copy below only if creating the workflow manually."
            command={workflowSnippet}
            copied={copiedId === 'cloud-yml'}
            onCopy={() => copyCommand('cloud-yml', workflowSnippet)}
          />
        </div>
      )}

      {buildVariant === 'debug' && (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              01. Open in Android Studio & Sync Gradle
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600">
              <li>
                Download and unzip{' '}
                <span className="font-mono text-xs text-slate-800">
                  VolumePowerPro-AndroidStudio.zip
                </span>
                .
              </li>
              <li>
                Launch <strong>Android Studio Ladybug (2024.2.1)</strong> or newer with JDK 17.
              </li>
              <li>
                Choose <strong>Open</strong> and select the extracted{' '}
                <span className="font-mono text-xs text-slate-800">VolumePowerPro</span> directory.
              </li>
              <li>
                Wait for Gradle sync to download AndroidX Compose, Material 3, and DataStore
                dependencies (SDK 35).
              </li>
            </ol>
          </section>

          <CommandCard
            title="02. Run Unit Tests & Compile Debug APK"
            subtitle="Produces app/build/outputs/apk/debug/app-debug.apk"
            command={debugBuildCmd}
            copied={copiedId === 'debug-build'}
            onCopy={() => copyCommand('debug-build', debugBuildCmd)}
          />

          <CommandCard
            title="03. Install on Physical Android Phone via ADB"
            subtitle="Connect a USB-debugging-enabled Android 9+ device to test hardware volume keys."
            command={adbInstallCmd}
            copied={copiedId === 'adb-install'}
            onCopy={() => copyCommand('adb-install', adbInstallCmd)}
          />
        </div>
      )}

      {buildVariant === 'release' && (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Configure Release Signing Keystore
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Customize your keystore filename and alias below to generate the exact{' '}
              <span className="font-mono text-xs">keytool</span> command.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="keystore-input" className="text-xs font-medium text-slate-700">
                  Keystore Filename
                </label>
                <input
                  id="keystore-input"
                  type="text"
                  value={keystoreFile}
                  onChange={(e) => setKeystoreFile(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
              <div>
                <label htmlFor="alias-input" className="text-xs font-medium text-slate-700">
                  Key Alias
                </label>
                <input
                  id="alias-input"
                  type="text"
                  value={keyAlias}
                  onChange={(e) => setKeyAlias(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                />
              </div>
            </div>
          </section>

          <CommandCard
            title="01. Generate Release Signing Keystore"
            subtitle="Keep your .jks file and password private and backed up outside Git."
            command={keystoreCmd}
            copied={copiedId === 'keystore'}
            onCopy={() => copyCommand('keystore', keystoreCmd)}
          />

          <CommandCard
            title="02. Build Minified Release APK"
            subtitle="R8/ProGuard shrinking is pre-configured with keep rules for AccessibilityService and DeviceAdmin."
            command={releaseBuildCmd}
            copied={copiedId === 'release-build'}
            onCopy={() => copyCommand('release-build', releaseBuildCmd)}
          />

          <section className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            <strong className="text-slate-900">GUI Alternative in Android Studio: </strong>
            Open <em>Build → Generate Signed App Bundle / APK…</em>, pick <strong>APK</strong>,
            select your keystore, choose the <strong>release</strong> build variant, and click{' '}
            <strong>Create</strong>.
          </section>
        </div>
      )}

      {/* Privacy & Security Audit */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-[#0F766E]" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Security & Privacy Checklist
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="font-semibold text-slate-900">No Internet Permission</p>
              <p className="text-xs text-slate-600">
                AndroidManifest.xml omits android.permission.INTERNET entirely.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="font-semibold text-slate-900">No Screen Content Reading</p>
              <p className="text-xs text-slate-600">
                canRetrieveWindowContent is explicitly false inside accessibility_service_config.xml.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="font-semibold text-slate-900">Local DataStore Persistence</p>
              <p className="text-xs text-slate-600">
                Settings stay strictly on-device with allowBackup=&quot;false&quot;.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="font-semibold text-slate-900">One-Tap Service Disable</p>
              <p className="text-xs text-slate-600">
                Flipping the Master Service switch restores native volume behavior immediately.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

interface CommandCardProps {
  title: string;
  subtitle: string;
  command: string;
  copied: boolean;
  onCopy: () => void;
}

function CommandCard({ title, subtitle, command, copied, onCopy }: CommandCardProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-slate-500" />
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#0F766E]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto bg-[#0F172A] px-5 py-4 font-mono text-xs leading-relaxed text-slate-100">
        <code>{command}</code>
      </pre>
    </section>
  );
}
