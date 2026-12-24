import { AndroidProjectFile, VolumePowerSettings } from '../../types/app';
import { COMPOSE_AND_TEST_FILES } from './composeAndTests';
import { CONFIG_AND_MANIFEST_FILES } from './configAndManifest';
import { CORE_AND_SERVICE_FILES } from './coreAndServices';

export const STATIC_PROJECT_FILES: AndroidProjectFile[] = [
  ...CONFIG_AND_MANIFEST_FILES,
  ...CORE_AND_SERVICE_FILES,
  ...COMPOSE_AND_TEST_FILES,
];

function toKotlinEnumName(value: string): string {
  return value.toUpperCase();
}

/**
 * Generates the full Android Studio project file list, dynamically injecting the
 * user's currently selected dashboard defaults into AppSettings.kt so downloaded
 * projects boot with their chosen configuration immediately.
 */
export function buildAndroidProjectFiles(settings: VolumePowerSettings): AndroidProjectFile[] {
  return STATIC_PROJECT_FILES.map((file) => {
    if (file.name !== 'AppSettings.kt') return file;

    const customizedContent = file.content
      .replace(
        /val masterEnabled: Boolean = (true|false)/,
        `val masterEnabled: Boolean = ${settings.masterEnabled}`
      )
      .replace(
        /val screenOnWakeEnabled: Boolean = (true|false)/,
        `val screenOnWakeEnabled: Boolean = ${settings.screenOnWakeEnabled}`
      )
      .replace(
        /val screenOffLockEnabled: Boolean = (true|false)/,
        `val screenOffLockEnabled: Boolean = ${settings.screenOffLockEnabled}`
      )
      .replace(
        /val volumeUpAction: VolumeAction = VolumeAction\.[A-Z_]+/,
        `val volumeUpAction: VolumeAction = VolumeAction.${toKotlinEnumName(settings.volumeUpAction)}`
      )
      .replace(
        /val volumeDownAction: VolumeAction = VolumeAction\.[A-Z_]+/,
        `val volumeDownAction: VolumeAction = VolumeAction.${toKotlinEnumName(settings.volumeDownAction)}`
      )
      .replace(
        /val volumeUpDoublePressEnabled: Boolean = (true|false)/,
        `val volumeUpDoublePressEnabled: Boolean = ${settings.volumeUpDoublePressEnabled}`
      )
      .replace(
        /val volumeUpDoublePressAction: VolumeAction = VolumeAction\.[A-Z_]+/,
        `val volumeUpDoublePressAction: VolumeAction = VolumeAction.${toKotlinEnumName(settings.volumeUpDoublePressAction)}`
      )
      .replace(
        /val volumeDownDoublePressEnabled: Boolean = (true|false)/,
        `val volumeDownDoublePressEnabled: Boolean = ${settings.volumeDownDoublePressEnabled}`
      )
      .replace(
        /val volumeDownDoublePressAction: VolumeAction = VolumeAction\.[A-Z_]+/,
        `val volumeDownDoublePressAction: VolumeAction = VolumeAction.${toKotlinEnumName(settings.volumeDownDoublePressAction)}`
      )
      .replace(
        /val combinedChordEnabled: Boolean = (true|false)/,
        `val combinedChordEnabled: Boolean = ${settings.combinedChordEnabled}`
      )
      .replace(
        /val combinedChordAction: VolumeAction = VolumeAction\.[A-Z_]+/,
        `val combinedChordAction: VolumeAction = VolumeAction.${toKotlinEnumName(settings.combinedChordAction)}`
      )
      .replace(
        /val doublePressWindowMs: Long = \d+L/,
        `val doublePressWindowMs: Long = ${settings.doublePressWindowMs}L`
      )
      .replace(
        /val chordWindowMs: Long = \d+L/,
        `val chordWindowMs: Long = ${settings.chordWindowMs}L`
      )
      .replace(
        /val autoStartOnBoot: Boolean = (true|false)/,
        `val autoStartOnBoot: Boolean = ${settings.autoStartOnBoot}`
      )
      .replace(
        /val preferredLockMethod: LockMethod = LockMethod\.[A-Z_]+/,
        `val preferredLockMethod: LockMethod = LockMethod.${toKotlinEnumName(settings.preferredLockMethod)}`
      )
      .replace(
        /val preserveMediaVolumeOnMusic: Boolean = (true|false)/,
        `val preserveMediaVolumeOnMusic: Boolean = ${settings.preserveMediaVolumeOnMusic}`
      )
      .replace(
        /val hapticFeedbackEnabled: Boolean = (true|false)/,
        `val hapticFeedbackEnabled: Boolean = ${settings.hapticFeedbackEnabled}`
      );

    return {
      ...file,
      content: customizedContent,
    };
  });
}
