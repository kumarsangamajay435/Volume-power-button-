import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PERMISSIONS,
  DEFAULT_SETTINGS,
  createInitialDetectorState,
  detectHardwarePress,
  evaluateReadiness,
  executeVolumeAction,
} from './volumeEngine';

test('single press on Volume Down locks screen via AccessibilityService', () => {
  const result = executeVolumeAction(
    'Volume Down (Single Press)',
    'LOCK_SCREEN',
    'ON',
    DEFAULT_SETTINGS,
    DEFAULT_PERMISSIONS
  );
  assert.equal(result.outcome, 'EXECUTED');
  assert.equal(result.nextScreenState, 'OFF');
  assert.match(result.apiUsed, /GLOBAL_ACTION_LOCK_SCREEN/);
});

test('falls back to Device Admin when AccessibilityService is disabled', () => {
  const result = executeVolumeAction(
    'Volume Down (Single Press)',
    'LOCK_SCREEN',
    'ON',
    DEFAULT_SETTINGS,
    { ...DEFAULT_PERMISSIONS, accessibilityEnabled: false, deviceAdminEnabled: true }
  );
  assert.equal(result.outcome, 'EXECUTED');
  assert.equal(result.nextScreenState, 'OFF');
  assert.match(result.apiUsed, /DevicePolicyManager\.lockNow/);
});

test('returns PERMISSION_MISSING when neither Accessibility nor Device Admin is enabled', () => {
  const result = executeVolumeAction(
    'Volume Down (Single Press)',
    'LOCK_SCREEN',
    'ON',
    DEFAULT_SETTINGS,
    { ...DEFAULT_PERMISSIONS, accessibilityEnabled: false, deviceAdminEnabled: false }
  );
  assert.equal(result.outcome, 'PERMISSION_MISSING');
  assert.equal(result.nextScreenState, 'ON');
});

test('honestly reports LIMITED_BY_OS when waking from deep sleep without OEM support', () => {
  const result = executeVolumeAction(
    'Volume Up (Double Press)',
    'WAKE_SCREEN',
    'OFF',
    { ...DEFAULT_SETTINGS, oemDeepSleepWakeHint: false },
    DEFAULT_PERMISSIONS
  );
  assert.equal(result.outcome, 'LIMITED_BY_OS');
  assert.equal(result.nextScreenState, 'OFF');
});

test('wakes display when OEM / WakeLock path is permitted', () => {
  const result = executeVolumeAction(
    'Volume Up (Double Press)',
    'WAKE_SCREEN',
    'OFF',
    { ...DEFAULT_SETTINGS, oemDeepSleepWakeHint: true },
    DEFAULT_PERMISSIONS
  );
  assert.equal(result.outcome, 'EXECUTED');
  assert.equal(result.nextScreenState, 'ON');
});

test('master switch OFF bypasses all volume actions', () => {
  const result = executeVolumeAction(
    'Volume Down (Single Press)',
    'LOCK_SCREEN',
    'ON',
    { ...DEFAULT_SETTINGS, masterEnabled: false },
    DEFAULT_PERMISSIONS
  );
  assert.equal(result.outcome, 'IGNORED');
  assert.equal(result.nextScreenState, 'ON');
});

test('detectHardwarePress recognizes double press within window and chord combo', () => {
  const s0 = createInitialDetectorState();
  const s1 = detectHardwarePress(s0, 'VOLUME_UP', 1000, DEFAULT_SETTINGS);
  assert.equal(s1.immediateTrigger, null);

  const s2 = detectHardwarePress(s1.nextState, 'VOLUME_UP', 1200, DEFAULT_SETTINGS);
  assert.equal(s2.immediateTrigger?.label, 'Volume Up (Double Press)');

  const s3 = detectHardwarePress(s1.nextState, 'VOLUME_DOWN', 1100, DEFAULT_SETTINGS);
  assert.equal(s3.immediateTrigger?.label, 'Volume Up + Volume Down');
});

test('evaluateReadiness flags missing critical permissions and battery risk', () => {
  const readiness = evaluateReadiness(DEFAULT_SETTINGS, {
    accessibilityEnabled: false,
    deviceAdminEnabled: false,
    batteryUnrestricted: false,
    foregroundServiceAllowed: true,
    bootReceiverEnabled: false,
  });
  assert.equal(readiness.canLockScreen, false);
  assert.equal(readiness.missingCritical.length, 1);
  assert.ok(readiness.recommendedWarnings.length >= 2);
});
