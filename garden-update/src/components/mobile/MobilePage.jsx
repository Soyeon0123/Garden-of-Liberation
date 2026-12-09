import { useState } from 'react'
import TimelinePage from '../flow/TimelinePage'
import CreditsScreen from '../flow/CreditsScreen'
import '../../styles/tokens.css'   // App.jsx 를 거치지 않고 열려도 색·글꼴 변수가 있도록
import './MobilePage.css'

// ─────────────────────────────────────────────────────────────
// MobilePage — 휴대폰에서 열었을 때의 간단한 화면
//   ① 체험은 데스크톱에서 → 주소 복사 / 공유
//   ② Timeline 보기   ③ Credits 보기
//   (Timeline·Credits 는 데스크톱과 같은 컴포넌트를 그대로 사용)
// ─────────────────────────────────────────────────────────────

const BASE = import.meta.env.BASE_URL

// 복사할 주소 — 쿼리(?mute 등) 없이 사이트 첫 화면 주소
const siteUrl = () => `${window.location.origin}${BASE}`

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // http 이거나 권한이 없을 때 대비
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    ta.remove()
    return ok
  }
}

export default function MobilePage() {
  const [view, setView] = useState('home')     // 'home' | 'timeline' | 'credits'
  const [copied, setCopied] = useState(null)   // null | 'ok' | 'fail'
  const url = siteUrl()
  const canShare = typeof navigator !== 'undefined' && !!navigator.share

  const onCopy = async () => {
    setCopied((await copyText(url)) ? 'ok' : 'fail')
    setTimeout(() => setCopied(null), 2200)
  }
  const onShare = () => {
    navigator.share({ title: 'The Garden of Liberation', url }).catch(() => {})
  }

  if (view === 'timeline') return <TimelinePage onBack={() => setView('home')} backLabel="Back" />
  // CreditsScreen 의 "Timeline" 버튼 → 타임라인, "Restart" 버튼 → 이 첫 화면으로
  if (view === 'credits')  return <CreditsScreen onTimeline={() => setView('timeline')} onRestart={() => setView('home')} />

  return (
    <main className="m-page">
      <div className="m-card">
        <p className="m-kicker">An interactive story of a name</p>
        <h1 className="m-title">The Garden of Liberation</h1>

        <p className="m-note">
          This experience is made for a <strong>desktop browser</strong>.<br />
          Copy the link and open it on your computer.
        </p>

        <div className="m-url" aria-label="Site address">{url}</div>

        <div className="m-actions">
          <button type="button" className="m-btn m-btn-primary" onClick={onCopy}>
            {copied === 'ok' ? 'Copied!' : copied === 'fail' ? 'Copy failed — hold the link above' : 'Copy link'}
          </button>
          {canShare && (
            <button type="button" className="m-btn" onClick={onShare}>Share</button>
          )}
        </div>

        <div className="m-divider" />

        <nav className="m-links">
          <button type="button" className="m-link" onClick={() => setView('timeline')}>
            <span>Timeline</span><span aria-hidden="true">→</span>
          </button>
          <button type="button" className="m-link" onClick={() => setView('credits')}>
            <span>Credits</span><span aria-hidden="true">→</span>
          </button>
        </nav>
      </div>
    </main>
  )
}
