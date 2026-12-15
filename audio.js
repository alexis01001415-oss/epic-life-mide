// Tema original en sol mayor. Cada compás tiene ocho corcheas.
// Los números son notas MIDI. Un punto deja silencio y un guion sostiene la nota.
const eighth = 30 / 108
const chords = {
  G: [43, 59, 62, 69], D: [38, 57, 62, 66], Em: [40, 59, 64, 67],
  C: [36, 55, 60, 64], Am: [45, 60, 64, 67], Bm: [47, 59, 62, 66],
}
const phrase = [
  ['G',  '71 - 74 . 76 74 . 71'], ['D',  '69 - . 66 69 - - .'],
  ['Em', '67 71 . 74 76 - 74 .'], ['C',  '72 - 71 67 - . . 69'],
  ['G',  '71 - 74 . 79 - 78 76'], ['Bm', '74 - . 71 69 - . 66'],
  ['Am', '67 69 . 72 71 - 69 .'], ['D',  '66 - - . . 62 66 69'],
]
const bridge = [
  ['C',  '76 - - 74 72 . . 67'], ['D',  '69 . 74 - . . 76 78'],
  ['Bm', '79 - 78 74 - . 71 .'], ['Em', '76 - - . . 71 69 67'],
  ['C',  '64 . 67 69 - . 71 .'], ['G',  '74 - . 71 67 - - .'],
  ['Am', '69 . 72 . 76 74 72 .'], ['D',  '69 - 66 . 69 - 74 .'],
]
const reprise = [
  ...phrase.slice(0, 4),
  ['Em', '71 - 74 . 76 - 79 .'], ['C', '76 - . 72 67 - 69 71'],
  ['D',  '74 . 69 66 69 - . 66'], ['G', '67 - - - . . 62 67'],
]
const score = [...phrase, ...bridge, ...reprise].map(([name, line]) => ({
  chord: chords[name], notes: line.split(' '),
}))
const hz = key => 440 * 2 ** ((key - 69) / 12)

function instruments(ctx) {
  const output = ctx.createGain()
  output.gain.value = .72
  output.connect(ctx.destination)
  // Pulso con los armónicos altos atenuados para suavizar el timbre de consola.
  const pulse = ctx.createPeriodicWave(new Float32Array(8),
    new Float32Array([0, 1, .14, .22, 0, .088, 0, .038]))
  const brush = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .09), ctx.sampleRate)
  const data = brush.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    const sample = Math.random() - .5
    data[i] = sample - last
    last = sample
  }
  const voices = new Set()

  function play(source, time, duration, level) {
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0, time)
    amp.gain.linearRampToValueAtTime(level, time + .006)
    amp.gain.exponentialRampToValueAtTime(level * .55, time + duration * .56)
    amp.gain.exponentialRampToValueAtTime(.00001, time + duration)
    source.connect(amp).connect(output)
    voices.add(source)
    source.onended = () => {
      voices.delete(source)
      source.disconnect()
      amp.disconnect()
    }
    source.start(time)
    source.stop(time + duration)
  }

  function tone(key, time, duration, level, type = 'triangle', bend = 0) {
    const osc = ctx.createOscillator()
    if (type === 'pulse') osc.setPeriodicWave(pulse)
    else osc.type = type
    osc.frequency.setValueAtTime(hz(key), time)
    if (bend) osc.frequency.exponentialRampToValueAtTime(hz(key + bend), time + duration * .65)
    play(osc, time, duration, level)
  }

  function step(index, time) {
    const bar = Math.floor(index / 8), beat = index % 8
    const { chord, notes } = score[bar]
    const [root, low, mid, high] = chord
    const quiet = bar >= 8 && bar < 12
    const t = time + (beat % 2 ? .022 : 0)
    if (+notes[beat]) {
      let end = beat + 1
      while (notes[end] === '-') end++
      const length = (end - beat - .14) * eighth
      tone(+notes[beat], t, length, quiet ? .05 : .062, 'pulse')
      if (length > .4) tone(+notes[beat], t + eighth * 1.5, .23, .015, 'sine')
    }
    if (beat === 0 || beat === 4) {
      tone(root + (beat && bar % 2 ? 7 : 0), t, .48, .115)
      if (!quiet) tone(48, t, .13, .085, 'sine', -17)
    } else if (beat === 3 || beat === 7) {
      tone(root + 12, t, .13, .046)
    }

    if (beat === 1 || beat === 5) {
      tone(low, t, .22, .031)
      tone(mid, t + .012, .24, .028)
      tone(high, t + .025, .26, .026)
    }
    if (!quiet && (beat % 2 || beat === 2 || beat === 6)) {
      const tap = ctx.createBufferSource()
      tap.buffer = brush
      play(tap, t, beat % 2 ? .036 : .085, beat % 2 ? .015 : .035)
    }
  }

  return {
    step, tone,
    stop() {
      output.disconnect()
      for (const source of voices) source.stop()
      voices.clear()
    },
  }
}

export function soundtrack() {
  let enabled = false, paused = false, context, band, timer
  let index = 0, next = 0, lastCoin = -1, lastJump = -1, lastChoice = -1
  const active = () => enabled && !paused && !document.hidden
  const sounding = () => band && active() && context.state === 'running'

  // El reloj de audio fija el ritmo aunque la animación pierda cuadros.
  function schedule() {
    if (!sounding()) return
    const now = context.currentTime
    if (next < now) next = now + .01
    while (next < now + .14) {
      band.step(index, next)
      index = (index + 1) % (score.length * 8)
      next += eighth
    }
  }

  function silence() {
    clearInterval(timer)
    band?.stop()
    band = null
  }

  function listen() {
    if (!active() || context?.state !== 'running') return silence()
    if (band) return
    band = instruments(context)
    next = context.currentTime + .015
    schedule()
    timer = setInterval(schedule, 60)
  }

  function sync() {
    if (!active()) {
      silence()
      if (context) {
        if (enabled) {
          context.suspend().catch(() => {})
        } else {
          context.onstatechange = null
          context.close().catch(() => {})
          context = null
          index = 0
          lastCoin = lastJump = lastChoice = -1
        }
      }
      return
    }
    if (!context) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Audio) return
      try { context = new Audio() } catch { return }
      context.onstatechange = listen
    }
    // Llamar a resume en el propio gesto, también si acaba de pedirse suspend.
    context.resume().then(listen, () => {})
    listen()
  }

  return {
    setEnabled(value) {
      enabled = !!value
      if (enabled) document.addEventListener('visibilitychange', sync)
      else document.removeEventListener('visibilitychange', sync)
      sync()
    },
    pause(value) {
      if (paused === !!value) return
      paused = !!value
      sync()
    },
    coin() {
      if (!sounding()) return
      const t = context.currentTime
      if (t - lastCoin < .14) return
      lastCoin = t
      const chord = score[Math.floor((index + score.length * 8 - 1) / 8) % score.length].chord
      band.tone(chord[2] + 12, t, .075, .034, 'sine')
      band.tone(chord[3] + 12, t + .046, .15, .03, 'sine')
    },
    jump() {
      if (!sounding()) return
      const t = context.currentTime
      if (t - lastJump < .13) return
      lastJump = t
      band.tone(55, t, .21, .069, 'pulse', 17)
    },
    choice() {
      if (!sounding()) return
      const t = context.currentTime
      if (t - lastChoice < .2) return
      lastChoice = t
      ;[67, 71, 74, 79].forEach((key, i) => band.tone(key, t + .071 * i, .24, .064))
    },
  }
}
