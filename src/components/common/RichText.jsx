import React from 'react'

// ─────────────────────────────────────────────────────────────
// RichText — 설명 글의 간단한 강조 표시를 화면용으로 바꿔 줌
//   ***굵게+기울임***   **굵게**   *기울임*
//   줄 맨 앞 "### " → 작은 소제목
//   (인벤토리 story/inventory.js, 타임라인 TimelinePage.jsx 에서 같이 사용)
// ─────────────────────────────────────────────────────────────

const TOKEN = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*)/g

export function Inline({ text }) {
  return text.split(TOKEN).filter(Boolean).map((part, i) => {
    if (part.startsWith('***') && part.endsWith('***')) return <strong key={i}><em>{part.slice(3, -3)}</em></strong>
    if (part.startsWith('**') && part.endsWith('**'))   return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>
    return <React.Fragment key={i}>{part}</React.Fragment>
  })
}

export default function RichText({ paragraphs = [], className, headingClassName }) {
  return (
    <div className={className}>
      {paragraphs.map((p, i) => p.startsWith('### ')
        ? <h4 key={i} className={headingClassName}><Inline text={p.slice(4)} /></h4>
        : <p key={i}><Inline text={p} /></p>)}
    </div>
  )
}
