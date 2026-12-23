import test from "node:test";
import assert from "node:assert/strict";
import { createPinkNoiseBuffer } from "../src/audio/pinkNoise.ts";

for (const sampleRate of [44100, 48000]) {
  test("stereo noise has the requested length at " + sampleRate + " Hz", () => {
    const context = {
      sampleRate,
      createBuffer(channels, length, rate) {
        assert.equal(channels, 2);
        assert.equal(rate, sampleRate);
        const data = [new Float32Array(length), new Float32Array(length)];
        return { getChannelData: i => data[i] };
      },
    };
    const audio = createPinkNoiseBuffer(context, 1);
    const left = audio.getChannelData(0), right = audio.getChannelData(1);
    for (const channel of [left, right]) {
      assert.equal(channel.length, sampleRate);
      assert.ok(channel.every(Number.isFinite));
      assert.ok(channel.some(value => value !== 0));
    }
    assert.notDeepEqual(left, right);
  });
}
