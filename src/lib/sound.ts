'use client'

/** Efek suara chiptune dari WebAudio (tanpa berkas audio) dan narasi dari suara bawaan peramban. */

let ctx: AudioContext | null = null

const audio = (): AudioContext | null => {
  if (typeof window === 'undefined') return null
  try {
    ctx ??= new AudioContext()
    return ctx
  } catch {
    return null
  }
}

const tone = (freq: number, start: number, length: number, gain = 0.06) => {
  const ac = audio()
  if (!ac) return
  const osc = ac.createOscillator()
  const vol = ac.createGain()
  osc.type = 'square'
  osc.frequency.value = freq
  vol.gain.value = gain
  osc.connect(vol).connect(ac.destination)
  const t0 = ac.currentTime + start
  osc.start(t0)
  vol.gain.setValueAtTime(gain, t0)
  vol.gain.linearRampToValueAtTime(0, t0 + length)
  osc.stop(t0 + length + 0.02)
}

export type Sfx = 'benar' | 'salah' | 'bintang' | 'klik'

export const playSfx = (name: Sfx) => {
  switch (name) {
    case 'benar':
      tone(660, 0, 0.08)
      tone(880, 0.08, 0.12)
      return
    case 'salah':
      tone(330, 0, 0.1, 0.04)
      tone(262, 0.1, 0.14, 0.04)
      return
    case 'bintang':
      ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.09))
      return
    case 'klik':
      tone(1200, 0, 0.03, 0.03)
  }
}

export const canSpeak = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window

/** Membacakan teks dengan suara bahasa Indonesia bila tersedia. */
export const speak = (text: string): boolean => {
  if (!canSpeak()) return false
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text.replace(/(\d+)\/(\d+)/g, '$1 per $2'))
  u.lang = 'id-ID'
  u.rate = 0.9
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('id'))
  if (voice) u.voice = voice
  synth.speak(u)
  return true
}

export const stopSpeaking = () => {
  if (canSpeak()) window.speechSynthesis.cancel()
}
