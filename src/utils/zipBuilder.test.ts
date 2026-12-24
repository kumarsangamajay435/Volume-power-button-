import test from 'node:test';
import assert from 'node:assert/strict';
import { buildZipBytes, crc32 } from './zipBuilder';

test('crc32 matches standard IEEE test vector', () => {
  const input = new TextEncoder().encode('123456789');
  assert.equal(crc32(input), 0xcbf43926);
});

test('buildZipBytes emits valid local header, central directory, and EOCD signatures', () => {
  const zip = buildZipBytes(
    [
      { path: 'VolumePowerPro/settings.gradle.kts', content: 'rootProject.name = "VolumePowerPro"\n' },
      { path: 'VolumePowerPro/README.md', content: '# Volume Power Pro\n' },
    ],
    new Date('2026-01-15T10:30:00Z')
  );

  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  // First 4 bytes must be Local File Header signature PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50);

  // Last 22 bytes must start with End of Central Directory signature PK\x05\x06
  const eocdOffset = zip.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  // Entry count = 2
  assert.equal(view.getUint16(eocdOffset + 10, true), 2);
});
