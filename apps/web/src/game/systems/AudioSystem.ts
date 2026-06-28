import { Howl, Howler } from "howler"

export const AUDIO_CUES = [
  "claim",
  "discovery",
  "upgrade",
  "decorationPlacement",
  "milestoneClaim",
  "eventClaim",
] as const

export type AudioCue = (typeof AUDIO_CUES)[number]

export interface SoundPlayer {
  play(cue: AudioCue): void
  setMuted(muted: boolean): void
}

type ToneSpec = {
  readonly frequencyHz: number
  readonly durationMs: number
  readonly volume: number
}

const SAMPLE_RATE = 8_000
const WAV_HEADER_BYTES = 44
const PCM_BYTES_PER_SAMPLE = 2
const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"

export const LOCAL_AUDIO_SOURCES: Record<AudioCue, string> = {
  claim: createToneDataUri({ frequencyHz: 523.25, durationMs: 120, volume: 0.18 }),
  discovery: createToneDataUri({ frequencyHz: 659.25, durationMs: 150, volume: 0.16 }),
  upgrade: createToneDataUri({ frequencyHz: 440, durationMs: 110, volume: 0.15 }),
  decorationPlacement: createToneDataUri({ frequencyHz: 392, durationMs: 100, volume: 0.14 }),
  milestoneClaim: createToneDataUri({ frequencyHz: 587.33, durationMs: 140, volume: 0.16 }),
  eventClaim: createToneDataUri({ frequencyHz: 493.88, durationMs: 130, volume: 0.15 }),
}

export class AudioSystem {
  private enabled = true
  private readonly player: SoundPlayer

  public constructor(player: SoundPlayer = new HowlerSoundPlayer()) {
    this.player = player
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled
    this.player.setMuted(!enabled)
  }

  public playClaim(): void {
    this.play("claim")
  }

  public playBubble(): void {
    this.playClaim()
  }

  public playDiscovery(): void {
    this.play("discovery")
  }

  public playUpgrade(): void {
    this.play("upgrade")
  }

  public playDecorationPlacement(): void {
    this.play("decorationPlacement")
  }

  public playMilestoneClaim(): void {
    this.play("milestoneClaim")
  }

  public playEventClaim(): void {
    this.play("eventClaim")
  }

  private play(cue: AudioCue): void {
    if (!this.enabled) {
      return
    }
    this.player.play(cue)
  }
}

export class HowlerSoundPlayer implements SoundPlayer {
  private readonly sounds: Record<AudioCue, Howl>

  public constructor(volume = 0.18) {
    Howler.volume(0.6)
    this.sounds = {
      claim: createHowl("claim", volume),
      discovery: createHowl("discovery", volume),
      upgrade: createHowl("upgrade", volume),
      decorationPlacement: createHowl("decorationPlacement", volume),
      milestoneClaim: createHowl("milestoneClaim", volume),
      eventClaim: createHowl("eventClaim", volume),
    }
  }

  public play(cue: AudioCue): void {
    this.sounds[cue].play()
  }

  public setMuted(muted: boolean): void {
    Howler.mute(muted)
  }
}

function createHowl(cue: AudioCue, volume: number): Howl {
  return new Howl({
    src: [LOCAL_AUDIO_SOURCES[cue]],
    volume,
  })
}

function createToneDataUri(spec: ToneSpec): string {
  const sampleCount = Math.max(1, Math.floor((SAMPLE_RATE * spec.durationMs) / 1_000))
  const bytes = new Uint8Array(WAV_HEADER_BYTES + sampleCount * PCM_BYTES_PER_SAMPLE)
  const view = new DataView(bytes.buffer)
  writeString(bytes, 0, "RIFF")
  view.setUint32(4, 36 + sampleCount * PCM_BYTES_PER_SAMPLE, true)
  writeString(bytes, 8, "WAVE")
  writeString(bytes, 12, "fmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, SAMPLE_RATE * PCM_BYTES_PER_SAMPLE, true)
  view.setUint16(32, PCM_BYTES_PER_SAMPLE, true)
  view.setUint16(34, 16, true)
  writeString(bytes, 36, "data")
  view.setUint32(40, sampleCount * PCM_BYTES_PER_SAMPLE, true)

  for (let index = 0; index < sampleCount; index += 1) {
    const progress = index / sampleCount
    const envelope = Math.sin(Math.PI * progress)
    const sample = Math.sin((2 * Math.PI * spec.frequencyHz * index) / SAMPLE_RATE)
    const value = Math.round(sample * envelope * spec.volume * 32_767)
    view.setInt16(WAV_HEADER_BYTES + index * PCM_BYTES_PER_SAMPLE, value, true)
  }

  return `data:audio/wav;base64,${encodeBase64(bytes)}`
}

function writeString(bytes: Uint8Array, offset: number, value: string): void {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    bytes[offset + index] = code
  }
}

function encodeBase64(bytes: Uint8Array): string {
  let output = ""
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index]
    const second = bytes[index + 1]
    const third = bytes[index + 2]
    if (first === undefined) {
      return output
    }
    output += BASE64_CHARS[first >> 2]
    output += BASE64_CHARS[((first & 0x03) << 4) | ((second ?? 0) >> 4)]
    output += second === undefined ? "=" : BASE64_CHARS[((second & 0x0f) << 2) | ((third ?? 0) >> 6)]
    output += third === undefined ? "=" : BASE64_CHARS[third & 0x3f]
  }
  return output
}
