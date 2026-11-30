/**
 * Original soundtrack, synthesized live with the Web Audio API (no audio files).
 * 128 BPM, 8 bars, exactly 15 seconds, so it loops in lockstep with the reel.
 */
const BPM = 128
const STEPS_PER_LOOP = 128 // 8 bars of sixteenth notes
export const LOOP_SECONDS = 15
const STEP = LOOP_SECONDS / STEPS_PER_LOOP // 60 / BPM / 4 = 0.1171875
const LOOKAHEAD = 0.25

// A minor, F, C, G: two bars each.
const CHORDS: readonly (readonly number[])[] = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 52, 55],
  [55, 59, 62],
]
const BASS_ROOTS = [45, 41, 36, 43]

const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

export class ReelAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private noise: AudioBuffer | null = null
  private timer: number | null = null
  private nextStep = 0
  private nextTime = 0

  get running(): boolean {
    return this.timer !== null
  }

  private comp: DynamicsCompressorNode | null = null
  private dest: MediaStreamAudioDestinationNode | null = null
  private readonly monitor: boolean

  /** `monitor: false` keeps the music silent in the speakers (used when exporting a video). */
  constructor(options: { monitor?: boolean } = {}) {
    this.monitor = options.monitor ?? true
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const ctx = new window.AudioContext()
      this.ctx = ctx
      this.comp = ctx.createDynamicsCompressor()
      this.master = ctx.createGain()
      this.master.gain.value = 0.55
      this.master.connect(this.comp)
      if (this.monitor) this.comp.connect(ctx.destination)
      this.noise = this.makeNoise(ctx)
    }
    return this.ctx
  }

  /** An audio stream of the soundtrack, for mixing into a recording. */
  async captureStream(): Promise<MediaStream> {
    const ctx = this.ensureContext()
    if (ctx.state === 'suspended') await ctx.resume()
    if (!this.dest && this.comp) {
      this.dest = ctx.createMediaStreamDestination()
      this.comp.connect(this.dest)
    }
    return this.dest!.stream
  }

  /** Start (or resync) playback so step 0 lines up with reel time 0. */
  async start(reelSeconds: number): Promise<void> {
    const ctx = this.ensureContext()
    if (ctx.state === 'suspended') await ctx.resume()
    const offset = reelSeconds % LOOP_SECONDS
    const step = Math.ceil(offset / STEP)
    this.nextStep = step
    this.nextTime = ctx.currentTime + (step * STEP - offset) + 0.02
    if (this.timer === null) {
      this.timer = window.setInterval(() => this.schedule(), 40)
    }
    this.schedule()
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer)
      this.timer = null
    }
    if (this.master && this.ctx) {
      const g = this.master.gain
      g.cancelScheduledValues(this.ctx.currentTime)
      g.setValueAtTime(g.value, this.ctx.currentTime)
      g.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.12)
      window.setTimeout(() => {
        if (this.master && this.timer === null) g.value = 0.55
      }, 200)
    }
  }

  private schedule(): void {
    const ctx = this.ctx
    if (!ctx) return
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      this.playStep(this.nextStep % STEPS_PER_LOOP, this.nextTime)
      this.nextStep += 1
      this.nextTime += STEP
    }
  }

  private playStep(step: number, time: number): void {
    const bar = Math.floor(step / 16)
    const inBar = step % 16
    const chordIdx = Math.floor(bar / 2) % 4
    const chord = CHORDS[chordIdx]

    // Pad on chord change.
    if (step % 32 === 0) this.pad(chord, time, STEP * 32)

    // Arp pluck every sixteenth, brighter after the intro bar.
    const tone = chord[(step * 2 + (inBar >> 2)) % 3] + (inBar % 4 === 3 ? 24 : 12)
    this.pluck(tone, time, bar === 0 ? 0.05 : 0.09)

    if (bar === 0) return

    // Drums, with a stripped last bar.
    const lastBar = bar === 7
    if (inBar % 4 === 0 && !lastBar) this.kick(time)
    if (inBar === 0 && lastBar) this.kick(time)
    if (inBar === 4 || inBar === 12) if (!lastBar) this.clap(time)
    if (inBar % 4 === 2) this.hat(time, 0.18)
    if (inBar % 2 === 1 && !lastBar) this.hat(time, 0.06)

    // Off-beat bass.
    if (!lastBar && inBar % 4 === 2) this.bass(BASS_ROOTS[chordIdx], time)
    if (!lastBar && inBar === 15) this.bass(BASS_ROOTS[chordIdx] + 12, time)

    // Riser into the loop point.
    if (lastBar && inBar === 0) this.riser(time, STEP * 16)
  }

  private env(g: GainNode, time: number, peak: number, attack: number, release: number): void {
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(peak, time + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, time + attack + release)
  }

  private kick(time: number): void {
    const ctx = this.ctx!
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(160, time)
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14)
    this.env(g, time, 0.95, 0.004, 0.22)
    osc.connect(g).connect(this.master!)
    osc.start(time)
    osc.stop(time + 0.3)
  }

  private noiseVoice(time: number, hz: number, type: BiquadFilterType, peak: number, release: number): void {
    const ctx = this.ctx!
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = hz
    const g = ctx.createGain()
    this.env(g, time, peak, 0.002, release)
    src.connect(f).connect(g).connect(this.master!)
    src.start(time)
    src.stop(time + release + 0.05)
  }

  private hat(time: number, peak: number): void {
    this.noiseVoice(time, 7500, 'highpass', peak, 0.05)
  }

  private clap(time: number): void {
    this.noiseVoice(time, 1800, 'bandpass', 0.5, 0.16)
  }

  private bass(midi: number, time: number): void {
    const ctx = this.ctx!
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.value = midiToHz(midi)
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(900, time)
    f.frequency.exponentialRampToValueAtTime(180, time + 0.2)
    const g = ctx.createGain()
    this.env(g, time, 0.4, 0.005, 0.2)
    osc.connect(f).connect(g).connect(this.master!)
    osc.start(time)
    osc.stop(time + 0.3)
  }

  private pluck(midi: number, time: number, peak: number): void {
    const ctx = this.ctx!
    const osc = ctx.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = midiToHz(midi)
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(3200, time)
    f.frequency.exponentialRampToValueAtTime(700, time + 0.14)
    const g = ctx.createGain()
    this.env(g, time, peak, 0.003, 0.14)
    osc.connect(f).connect(g).connect(this.master!)
    osc.start(time)
    osc.stop(time + 0.2)
  }

  private pad(chord: readonly number[], time: number, length: number): void {
    const ctx = this.ctx!
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(0.09, time + length * 0.35)
    g.gain.exponentialRampToValueAtTime(0.0001, time + length)
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 1100
    f.connect(g).connect(this.master!)
    for (const note of chord) {
      for (const detune of [-7, 7]) {
        const osc = ctx.createOscillator()
        osc.type = 'sawtooth'
        osc.frequency.value = midiToHz(note)
        osc.detune.value = detune
        osc.connect(f)
        osc.start(time)
        osc.stop(time + length + 0.05)
      }
    }
  }

  private riser(time: number, length: number): void {
    const ctx = this.ctx!
    const src = ctx.createBufferSource()
    src.buffer = this.noise
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 2
    f.frequency.setValueAtTime(400, time)
    f.frequency.exponentialRampToValueAtTime(7000, time + length)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, time)
    g.gain.exponentialRampToValueAtTime(0.28, time + length * 0.95)
    g.gain.exponentialRampToValueAtTime(0.0001, time + length)
    src.connect(f).connect(g).connect(this.master!)
    src.start(time)
    src.stop(time + length + 0.05)
  }

  private makeNoise(ctx: AudioContext): AudioBuffer {
    const len = ctx.sampleRate * 2
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
    return buf
  }
}

export const REEL_BPM = BPM
