import { describe, expect, it } from "vitest"
import {
  AUDIO_CUES,
  AudioSystem,
  LOCAL_AUDIO_SOURCES,
  type AudioCue,
  type SoundPlayer,
} from "./AudioSystem"

class FakeSoundPlayer implements SoundPlayer {
  public readonly calls: AudioCue[] = []

  public play(cue: AudioCue): void {
    this.calls.push(cue)
  }

  public setMuted(_muted: boolean): void {}
}

describe("AudioSystem", () => {
  it("routes soft local cues through an injected fake sound player", () => {
    // Given: an audio system backed by a fake player instead of speakers.
    const player = new FakeSoundPlayer()
    const audio = new AudioSystem(player)

    // When: every gameplay feedback cue is played.
    audio.playClaim()
    audio.playDiscovery()
    audio.playUpgrade()
    audio.playDecorationPlacement()
    audio.playMilestoneClaim()
    audio.playEventClaim()

    // Then: distinct method routing is observable through the fake call array.
    expect(player.calls).toEqual([
      "claim",
      "discovery",
      "upgrade",
      "decorationPlacement",
      "milestoneClaim",
      "eventClaim",
    ])
  })

  it("keeps gameplay calls silent while disabled", () => {
    // Given: a muted audio system with a fake player.
    const player = new FakeSoundPlayer()
    const audio = new AudioSystem(player)
    audio.setEnabled(false)

    // When: gameplay code attempts to play successful feedback.
    audio.playClaim()
    audio.playDiscovery()
    audio.playUpgrade()
    audio.playDecorationPlacement()
    audio.playMilestoneClaim()
    audio.playEventClaim()

    // Then: mute prevents any play attempt from reaching the player.
    expect(player.calls).toEqual([])
  })

  it("uses only generated local wav data uris for every cue", () => {
    // Given: the production cue source map.
    const cueEntries = AUDIO_CUES.map((cue) => [cue, LOCAL_AUDIO_SOURCES[cue]] as const)

    // When / Then: each cue is a generated local WAV data URI with no external asset URL.
    expect(cueEntries.map(([cue]) => cue)).toEqual([
      "claim",
      "discovery",
      "upgrade",
      "decorationPlacement",
      "milestoneClaim",
      "eventClaim",
    ])
    expect(cueEntries.every(([, source]) => source.startsWith("data:audio/wav;base64,"))).toBe(true)
    expect(cueEntries.some(([, source]) => /https?:\/\//i.test(source))).toBe(false)
  })
})
