import { useEffect, useRef } from 'react'
import { Inline } from '../common/RichText'
import './TimelinePage.css'

// ─────────────────────────────────────────────────────────────
// 타임라인 (Timeline Final V2)
//   데스크톱(크레딧에서 진입)과 모바일 페이지가 같은 내용(TimelineContent)을 공유
//
//   글 고치기: 아래 TIMELINE_ERAS 만 고치면 돼요
//     year  : 연도 (기간은 '1917–1928')
//     verb  : 연도 옆 한 단어 (Established, Published …)
//     body  : 본문 — 한 줄 = 한 문단, **굵게** *기울임*
//     quote : 아래에 붙는 한 줄 인용 (없으면 생략)
//     key   : true 면 강조 (문서에서 형광펜 친 1933·1937)
//     kind  : 'history' 면 역사 사건 표시 (식민 통치·독립 등)
// ─────────────────────────────────────────────────────────────

export const TIMELINE_ERAS = [
  {
    id: 'authority',
    title: 'The Authority of Naming',
    events: [
      {
        year: '1753', verb: 'Established',
        body: ["Scientific botanical naming by recognizing *Linnaeus' Species Plantarum*"],
        quote: 'Scientific names became a universal language.',
      },
      {
        year: '1775', verb: 'Visited and Introduced',
        body: ['Carl Thunberg, a student of Linnaeus, visited Japan and introduced Linnaean botany to Japan, influencing Japanese natural history'],
        quote: 'Western taxonomy entered East Asia.',
      },
      {
        year: '1905', verb: 'Standardized & Colonized',
        body: [
          'Modern botanical nomenclature was standardized at the International Botanical Congress in Vienna, where the principles of priority and authorship established scientific authority over plant naming.',
          '**Japan-Korea Treaty of 1905** (the treaty deprived Korea of its diplomatic sovereignty and made Korea a protectorate of Imperial Japan)',
        ],
        quote: 'Naming became scientific authority.',
      },
      {
        year: '1906', verb: 'Began',
        body: ["Nakai's Research on Korean plants relying solely on herbarium specimens in University of Tokyo laboratory and Nakai studied Korean plants before ever visiting Korea"],
      },
      {
        year: '1909', verb: 'Published',
        body: ["Nakai's *'Flora Koreana'* publication without visiting Korea and he made first visit to Korea after his graduation"],
      },
      {
        year: '1910', verb: 'Annexed', kind: 'history',
        body: ['Korea by The Japan-Korea Annexation Treaty, Japan formally annexed Korea following the Japan-Korea Treaty of 1905 and the Japan-Korea Treaty of 1907'],
      },
      {
        year: '1913', verb: 'Secured',
        body: ["Nakai's colonial support from the Japanese Government-General of Korea, linking botanical research with colonial administration"],
        quote: 'Science became part of colonial governance.',
      },
    ],
  },
  {
    id: 'reclaiming',
    title: 'Reclaiming Local Knowledge',
    events: [
      {
        year: '1917–1928', verb: 'Studied',
        body: ['Chang, Hyung Doo studied modern botany in Japan under Tomitaro Makino, widely regarded as the father of Japanese botany, at the University of Tokyo before returning to Korea to document native flora'],
      },
      {
        year: '1927–1943', verb: 'Collected',
        body: ['Chang, Hyung Doo returned to Korea and he collected Korean flora (native Korean plants)'],
      },
      {
        year: '1933', verb: 'Founded', key: true,
        body: ["**The Joseon Natural History Research Society** composed entirely of Korean botanists and researchers by including Chang, Hyung Doo together with **the Korean Language Society**'s \"Unified Hangul Orthography\""],
        quote: 'Korean scientists began reclaiming local knowledge.',
      },
      {
        year: '1937', verb: 'Published', key: true,
        body: [
          '*Joseon singmul hyangmyeongjip* (Collection of Korean Plant Names) by **The Joseon Natural History Research Society**',
          'The first standardized Korean plant names were published.',
        ],
        quote: 'Plants were given standardized Korean names.',
      },
    ],
  },
  {
    id: 'liberation',
    title: 'After Liberation',
    events: [
      {
        year: '1945', verb: 'Liberated', kind: 'history',
        body: ['Korea, Korean Independence'],
      },
      {
        year: '1949', verb: 'Educated',
        body: [
          '**Expanded Korean Botanical Education**',
          "*Student Flora of Joseon* – Chang, Hyung Doo's educational Botanical dictionary for the next generation (students) through Korean botanical publications",
          '*Joseon singmul myeongjip* – It is published with additional 1,000 plant species to "Nomenclature of Korean Plants" following Korean Independence.',
        ],
        quote: 'Botanical knowledge returned to the public.',
      },
    ],
  },
]

// 마지막 "Today" 블록
export const TIMELINE_TODAY = {
  title: 'The Garden of Liberation',
  quote: 'The names we use today carry the histories of those who named, recorded, and reclaimed them.',
}

// 예전 코드(모바일 등)가 쓰던 평평한 목록도 그대로 내보냄
export const TIMELINE_EVENTS = TIMELINE_ERAS.flatMap((era) => era.events)

// 화면에 들어올 때 살짝 떠오르게
function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const els = root.querySelectorAll('.tl-reveal')
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) } })
    }, { threshold: 0.15 })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return ref
}

export function TimelineContent() {
  const ref = useReveal()
  return (
    <div className="tl" ref={ref}>
      <header className="tl-head">
        <p className="tl-kicker">Miseon namu · Abeliophyllum distichum</p>
        <h1>Timeline</h1>
        <p className="tl-lede">Who gave the name, and what that name leaves behind.</p>
      </header>

      {TIMELINE_ERAS.map((era) => (
        <section key={era.id} className="tl-era">
          <h2 className="tl-era-title tl-reveal">{era.title}</h2>
          <ol className="tl-list">
            {era.events.map((e) => (
              <li key={e.year + e.verb} className={`tl-event tl-reveal${e.key ? ' is-key' : ''}${e.kind === 'history' ? ' is-history' : ''}`}>
                <div className="tl-year">{e.year}</div>
                <div className="tl-dot" aria-hidden="true" />
                <div className="tl-body">
                  <h3 className="tl-verb">
                    {e.verb}
                    {e.kind === 'history' && <span className="tl-tag">History</span>}
                  </h3>
                  {e.body.map((p, i) => <p key={i}><Inline text={p} /></p>)}
                  {e.quote && <blockquote className="tl-quote">“{e.quote}”</blockquote>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className="tl-today tl-reveal">
        <div className="tl-today-year">Today</div>
        <h2>{TIMELINE_TODAY.title}</h2>
        <blockquote>“{TIMELINE_TODAY.quote}”</blockquote>
      </section>
    </div>
  )
}

export default function TimelinePage({ onBack, backLabel = 'Back to credits' }) {
  return (
    <div className="tl-page">
      <button type="button" className="tl-back" onClick={onBack}>← {backLabel}</button>
      <TimelineContent />
    </div>
  )
}
