// Synthesized "busshaa" splash sounds. No audio assets, no downloads.
export function createBusshaaSound() {
  let ctx = null
  let master = null
  let noiseBuffer = null
  let muted = false

  function ensureContext() {
    if (ctx) return ctx
    const AudioCtor = window.AudioContext || window.webkitAudioContext
    if (!AudioCtor) return null
    ctx = new AudioCtor()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)

    const length = Math.floor(ctx.sampleRate * 0.5)
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
    return ctx
  }

  function resume() {
    const audio = ensureContext()
    if (audio && audio.state === 'suspended') audio.resume()
  }

  // combo raises the pitch; stomp is bigger; black is a dull thud.
  function smash({ combo = 0, stomp = false, kind = 'red' } = {}) {
    if (muted) return
    const audio = ensureContext()
    if (!audio) return
    if (audio.state === 'suspended') audio.resume()
    const now = audio.currentTime
    const pitch = 1 + Math.min(combo, 40) * 0.018

    // Splash: filtered noise burst sweeping down.
    const noise = audio.createBufferSource()
    noise.buffer = noiseBuffer
    const filter = audio.createBiquadFilter()
    filter.type = 'lowpass'
    const baseFreq = kind === 'black' ? 700 : 2600 * pitch
    filter.frequency.setValueAtTime(baseFreq, now)
    filter.frequency.exponentialRampToValueAtTime(240, now + (stomp ? 0.34 : 0.22))
    const noiseGain = audio.createGain()
    const peak = stomp ? 0.95 : 0.65
    noiseGain.gain.setValueAtTime(peak, now)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + (stomp ? 0.4 : 0.26))
    noise.connect(filter).connect(noiseGain).connect(master)
    noise.start(now)
    noise.stop(now + 0.45)

    // Body: low sine thump.
    const osc = audio.createOscillator()
    osc.type = 'sine'
    const startFreq = (kind === 'gold' ? 320 : 190) * pitch
    osc.frequency.setValueAtTime(startFreq, now)
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.22)
    const oscGain = audio.createGain()
    oscGain.gain.setValueAtTime(stomp ? 0.8 : 0.5, now)
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)
    osc.connect(oscGain).connect(master)
    osc.start(now)
    osc.stop(now + 0.3)

    if (kind === 'gold') {
      // Little sparkle arpeggio for the fever daruma.
      ;[880, 1174, 1568].forEach((freq, i) => {
        const sparkle = audio.createOscillator()
        sparkle.type = 'triangle'
        sparkle.frequency.value = freq
        const gain = audio.createGain()
        const at = now + i * 0.07
        gain.gain.setValueAtTime(0.22, at)
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.22)
        sparkle.connect(gain).connect(master)
        sparkle.start(at)
        sparkle.stop(at + 0.25)
      })
    }
  }

  function dive() {
    if (muted) return
    const audio = ensureContext()
    if (!audio) return
    if (audio.state === 'suspended') audio.resume()
    const now = audio.currentTime
    const noise = audio.createBufferSource()
    noise.buffer = noiseBuffer
    const filter = audio.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 1.4
    filter.frequency.setValueAtTime(500, now)
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.16)
    const gain = audio.createGain()
    gain.gain.setValueAtTime(0.32, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
    noise.connect(filter).connect(gain).connect(master)
    noise.start(now)
    noise.stop(now + 0.22)
  }

  function setMuted(value) {
    muted = value
  }

  return { resume, smash, dive, setMuted, get muted() { return muted } }
}
