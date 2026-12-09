import { useEffect, useRef, useState } from 'react'

// ─────────────────────────────────────────────────────────────
// MotionPlayer — 챕터 모션그래픽/애니메이션 영상을 전체화면으로 재생
//   - src: 주소 하나(문자열) 또는 [{ src, type }, ...] 목록 (assets.js MOTION)
//          목록이면 위에서부터 브라우저가 재생할 수 있는 첫 파일을 고름 (webm → mp4)
//   - 끝나면 천천히 어두워진 뒤 onComplete()
//   - 브라우저가 소리 있는 자동재생을 막으면 소리 없이 재생하고 "소리 켜기" 버튼을 보여줌
//   - allowSkip 이면 오른쪽 아래에 건너뛰기 버튼 (2회차 이상 / 개발 중)
// ─────────────────────────────────────────────────────────────

const FADE_MS = 600

const toSources = (src) =>
  (Array.isArray(src) ? src : [src])
    .filter(Boolean)
    .map((s) => (typeof s === 'string' ? { src: s } : s))

export default function MotionPlayer({ src, onComplete, allowSkip = false }) {
  const videoRef = useRef(null)
  const doneRef  = useRef(false)
  const [muted,   setMuted]   = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [failed,  setFailed]  = useState(false)

  const sources = toSources(src)
  const videoKey = sources.map((s) => s.src).join('|')

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    setLeaving(true)
    setTimeout(() => onComplete?.(), FADE_MS)
  }

  const fail = () => {
    console.warn('[MotionPlayer] 영상을 불러오지 못했어요:', sources.map((s) => s.src))
    setFailed(true)
  }

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.play().catch((err) => {
      // 파일 문제(NotSupportedError)는 onError 쪽에서 처리 — 여기선 자동재생 차단만
      if (err?.name !== 'NotAllowedError') return
      // 소리 있는 자동재생이 막힌 경우 → 소리 끄고 재생
      v.muted = true
      setMuted(true)
      v.play().catch(() => {})
    })
  }, [videoKey])

  const unmute = (e) => {
    e.stopPropagation()
    const v = videoRef.current
    if (!v) return
    v.muted = false
    setMuted(false)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'black',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      opacity: leaving ? 0 : 1,
      transition: `opacity ${FADE_MS}ms ease`,
      animation: 'motionIn 0.6s ease both',
    }}>
      {!failed && sources.length > 0 ? (
        // key: 영상이 바뀌면 <video> 를 새로 만들어야 <source> 를 다시 고름
        <video
          key={videoKey}
          ref={videoRef}
          playsInline
          preload="auto"
          onEnded={finish}
          onError={fail}
          onLoadedData={() => console.info('[MotionPlayer] 재생 파일:', videoRef.current?.currentSrc)}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        >
          {sources.map((s, i) => (
            <source
              key={s.src}
              src={s.src}
              type={s.type}
              // <source> 를 쓰면 실패 신호가 <video> 가 아니라 각 <source> 에서 와요.
              // 마지막 파일까지 실패했을 때만 "불러오지 못함" 화면으로
              onError={i === sources.length - 1 ? fail : undefined}
            />
          ))}
        </video>
      ) : (
        <div onClick={finish} style={{ color: 'white', fontFamily: 'var(--font-body)', fontSize: '15px', opacity: 0.8, cursor: 'pointer', textAlign: 'center', lineHeight: 1.8 }}>
          The video could not be loaded.<br />Click to continue ▶
        </div>
      )}

      {muted && !failed && (
        <button onClick={unmute} style={btnStyle({ left: '32px' })}>🔊 Sound on</button>
      )}
      {allowSkip && !failed && (
        <button onClick={(e) => { e.stopPropagation(); finish() }} style={btnStyle({ right: '32px' })}>Skip ▶</button>
      )}

      <style>{`@keyframes motionIn { from { opacity: 0 } to { opacity: 1 } }`}</style>
    </div>
  )
}

const btnStyle = (side) => ({
  position: 'absolute', bottom: '32px', ...side,
  padding: '10px 20px', borderRadius: '20px',
  background: 'rgba(0,0,0,0.55)', color: 'white',
  border: '1px solid rgba(255,255,255,0.35)',
  fontFamily: 'var(--font-body)', fontSize: '14px',
  cursor: 'pointer',
})
