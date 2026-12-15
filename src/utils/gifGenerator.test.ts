import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateFirewallGifBytes,
  getFirewallGifDataUrl,
} from './gifGenerator';
import type { FirewallId } from '../game/types';

test('each firewall generates a valid multi-frame animated GIF89a with NETSCAPE2.0 loop', () => {
  for (const fwId of [1, 2, 3, 4] as FirewallId[]) {
    const bytes = generateFirewallGifBytes(fwId);
    const header = String.fromCharCode(...bytes.slice(0, 6));
    assert.equal(header, 'GIF89a', `FW${fwId} must start with GIF89a header`);
    assert.equal(bytes[bytes.length - 1], 0x3b, `FW${fwId} must end with GIF trailer 0x3B`);

    // Check NETSCAPE2.0 loop block exists
    const rawStr = Buffer.from(bytes).toString('latin1');
    assert.ok(rawStr.includes('NETSCAPE2.0'), `FW${fwId} must contain NETSCAPE2.0 infinite loop block`);

    // Count Graphic Control Extension markers (0x21 0xF9 0x04) -> expect 12 frames
    let gceCount = 0;
    for (let i = 0; i < bytes.length - 2; i++) {
      if (bytes[i] === 0x21 && bytes[i + 1] === 0xf9 && bytes[i + 2] === 0x04) {
        gceCount++;
      }
    }
    assert.equal(gceCount, 12, `FW${fwId} should encode 12 animated frames`);

    // Verify base64 data URI
    const dataUrl = getFirewallGifDataUrl(fwId);
    assert.ok(dataUrl.startsWith('data:image/gif;base64,'));
    assert.ok(dataUrl.length > 1500, `FW${fwId} base64 payload should be substantial`);
  }
});
