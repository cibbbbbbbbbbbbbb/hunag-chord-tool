import { useEffect, useMemo, useRef, useState } from 'react'

const KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb', 'Am', 'Em', 'Bm', 'Dm']
const NOTE: Record<string, number> = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 }
const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

type Mood = '療癒' | '憂鬱' | '熱血' | '夢幻' | '爵士'
/** scale-degree templates: [degree offset semitones from tonic, quality] */
const TEMPLATES: Record<Mood, [number, string][][]> = {
  '療癒': [[[0, 'maj7'], [9, 'm7'], [5, 'maj7'], [7, '6']], [[0, 'add9'], [7, ''], [9, 'm7'], [5, 'maj7']]],
  '憂鬱': [[[9, 'm7'], [5, 'maj7'], [0, 'maj7'], [7, '6']], [[9, 'm'], [4, 'm7'], [5, ''], [7, '']]],
  '熱血': [[[0, ''], [7, ''], [9, 'm'], [5, '']], [[9, 'm'], [5, ''], [0, ''], [7, '']]],
  '夢幻': [[[0, 'maj9'], [4, 'm7'], [5, 'maj7'], [2, 'm9']], [[5, 'maj7'], [0, 'maj7'], [2, 'm7'], [7, '7sus4']]],
  '爵士': [[[2, 'm7'], [7, '7'], [0, 'maj7'], [9, '7']], [[0, 'maj7'], [9, '7'], [2, 'm7'], [7, '7']]],
}
const QUALITY_NOTES: Record<string, number[]> = {
  '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '7': [0, 4, 7, 10],
  '6': [0, 4, 7, 9], add9: [0, 4, 7, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], '7sus4': [0, 5, 7, 10],
}

function tonicOf(key: string) { return key.replace(/m$/, '') }
function chordName(key: string, offset: number, quality: string) {
  const root = NAMES[(NOTE[tonicOf(key)] + offset) % 12]
  return root + quality
}
function chordFreqs(key: string, offset: number, quality: string) {
  const rootMidi = 60 + ((NOTE[tonicOf(key)] + offset) % 12)
  return (QUALITY_NOTES[quality] ?? [0, 4, 7]).map(iv => 440 * Math.pow(2, (rootMidi + iv - 69) / 12))
}

export default function App() {
  const [key, setKey] = useState('C')
  const [mood, setMood] = useState<Mood>('療癒')
  const [variant, setVariant] = useState(0)
  const [playing, setPlaying] = useState(-1)
  const [bpm, setBpm] = useState(92)
  const [copied, setCopied] = useState(false)
  const [favs, setFavs] = useState<string[]>(() => JSON.parse(localStorage.getItem('chord-favs') ?? '[]'))
  const ctxRef = useRef<AudioContext | null>(null)
  const taps = useRef<number[]>([])

  const template = TEMPLATES[mood][variant % TEMPLATES[mood].length]
  const chords = useMemo(() => template.map(([off, q]) => ({ name: chordName(key, off, q), off, q })), [key, template])
  const progression = chords.map(c => c.name).join(' – ')

  useEffect(() => { localStorage.setItem('chord-favs', JSON.stringify(favs)) }, [favs])

  function audio() {
    if (!ctxRef.current) ctxRef.current = new AudioContext()
    return ctxRef.current
  }
  function playChord(off: number, q: string, when = 0, dur = 1.6) {
    const ctx = audio(); const t = ctx.currentTime + when
    for (const f of chordFreqs(key, off, q)) {
      const osc = ctx.createOscillator(); const gain = ctx.createGain()
      osc.type = 'triangle'; osc.frequency.value = f
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.12, t + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      osc.connect(gain).connect(ctx.destination); osc.start(t); osc.stop(t + dur)
    }
  }
  function playAll() {
    const beat = 60 / bpm * 2
    chords.forEach((c, i) => {
      playChord(c.off, c.q, i * beat, beat + 0.4)
      setTimeout(() => setPlaying(i), i * beat * 1000)
    })
    setTimeout(() => setPlaying(-1), chords.length * beat * 1000)
  }
  function tap() {
    const now = performance.now()
    taps.current = [...taps.current.filter(t => now - t < 2500), now]
    if (taps.current.length >= 2) {
      const gaps = taps.current.slice(1).map((t, i) => t - taps.current[i])
      setBpm(Math.round(60000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)))
    }
  }
  async function copy() {
    await navigator.clipboard.writeText(`${progression}（${key} 調・${mood}・${bpm} BPM）`)
    setCopied(true); setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="wrap">
      <header>
        <h1>🐊 胡安格和弦小工具</h1>
        <p>寫歌卡住？選調性與情緒，馬上生一組能聽的四和弦進行。</p>
      </header>
      <section className="card">
        <label>調性</label>
        <div className="row">{KEYS.map(k => <button key={k} className={k === key ? 'on' : ''} onClick={() => setKey(k)}>{k}</button>)}</div>
        <label>情緒</label>
        <div className="row">{(Object.keys(TEMPLATES) as Mood[]).map(m => <button key={m} className={m === mood ? 'on' : ''} onClick={() => { setMood(m); setVariant(0) }}>{m}</button>)}</div>
        <div className="chords">
          {chords.map((c, i) => (
            <button key={i} className={`chord ${playing === i ? 'playing' : ''}`} onClick={() => playChord(c.off, c.q)}>
              <span>{c.name}</span><small>點我試聽</small>
            </button>
          ))}
        </div>
        <p className="prog">{progression}</p>
        <div className="row center">
          <button className="primary" onClick={playAll}>▶ 播放進行</button>
          <button onClick={() => setVariant(v => v + 1)}>換一組</button>
          <button onClick={copy}>{copied ? '已複製 ✓' : '複製進行'}</button>
          <button onClick={() => setFavs(f => f.includes(progression) ? f : [progression, ...f].slice(0, 12))}>收藏</button>
        </div>
        <div className="tempo">
          <button className="tap" onClick={tap}>Tap Tempo<br /><b>{bpm} BPM</b></button>
          <input type="range" min={50} max={160} value={bpm} onChange={e => setBpm(+e.target.value)} />
        </div>
      </section>
      {favs.length > 0 && (
        <section className="card">
          <h2>我的收藏</h2>
          <ul className="favs">{favs.map(f => <li key={f}><span>{f}</span><button onClick={() => setFavs(x => x.filter(y => y !== f))}>刪除</button></li>)}</ul>
        </section>
      )}
      <footer>胡安格 HUNAG（唱歌的人 × 做軟體的人）× 布丁製作・合作私訊 IG @hunagsing</footer>
    </div>
  )
}
