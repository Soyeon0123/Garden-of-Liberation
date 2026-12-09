import { useEffect, useState } from 'react'
import { ITEMS } from '../../story/assets'
import { INVENTORY_CHAPTERS, INVENTORY_TEXT } from '../../story/inventory'
import RichText from '../common/RichText'
import './InventoryPage.css'

// ─────────────────────────────────────────────────────────────
// InventoryPage — 모은 아이템을 보고 설명을 읽는 화면
//   왼쪽: 챕터별 3칸씩 (아직 못 모은 칸은 실루엣 + ?)
//   오른쪽: 고른 아이템의 그림·이름·설명 (펼친 페이지가 있으면 Cover / Inside 전환)
//   닫기: × 버튼, 바깥 클릭, Esc
// ─────────────────────────────────────────────────────────────

const ALL_IDS = Object.keys(ITEMS)

export default function InventoryPage({ collected = [], onClose }) {
  const has = (id) => collected.includes(id)
  // 처음 열면 가장 최근에 얻은 아이템을 보여줌
  const [selected, setSelected] = useState(() => collected[collected.length - 1] ?? null)
  const [showPage, setShowPage] = useState(false)

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const pick = (id) => {
    if (!has(id)) return
    setSelected(id)
    setShowPage(false)
  }

  const item = selected ? ITEMS[selected] : null
  const chapterInfo = item && INVENTORY_CHAPTERS.find((c) => c.chapter === item.chapter)

  return (
    <div className="inv-overlay" onClick={onClose}>
      <div className="inv-book" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Inventory">
        <div className="inv-corner" />
        <button type="button" className="inv-close" onClick={onClose} aria-label="Close inventory">×</button>

        {/* ── 왼쪽: 수집 칸 ── */}
        <aside className="inv-shelf">
          <header className="inv-shelf-head">
            <h2>Inventory</h2>
            <span className="inv-count">{collected.length} / {ALL_IDS.length}</span>
          </header>

          {INVENTORY_CHAPTERS.map(({ chapter, subtitle }) => (
            <section key={chapter} className="inv-chapter">
              <div className="inv-chapter-label">
                Chapter {chapter}{subtitle && <span> · {subtitle}</span>}
              </div>
              <div className="inv-slots">
                {ALL_IDS.filter((id) => ITEMS[id].chapter === chapter).map((id) => {
                  const owned = has(id)
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`inv-slot${owned ? '' : ' is-locked'}${selected === id ? ' is-selected' : ''}`}
                      onClick={() => pick(id)}
                      disabled={!owned}
                      title={owned ? ITEMS[id].name : 'Not collected yet'}
                    >
                      <img src={ITEMS[id].image} alt={owned ? ITEMS[id].name : ''} draggable={false} />
                      {!owned && <span className="inv-slot-q">?</span>}
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </aside>

        {/* ── 오른쪽: 상세 정보 ── */}
        <section className="inv-detail">
          {!item ? (
            <div className="inv-empty">
              <p>Your inventory is empty.</p>
              <p>Items you find while exploring the garden will be kept here.</p>
            </div>
          ) : (
            <div key={selected} className="inv-detail-inner">
              <div className="inv-figure">
                <img src={showPage && item.page ? item.page : item.image} alt={item.name} draggable={false} />
              </div>
              {item.page && (
                <div className="inv-tabs">
                  <button type="button" className={!showPage ? 'is-on' : ''} onClick={() => setShowPage(false)}>Cover</button>
                  <button type="button" className={showPage ? 'is-on' : ''} onClick={() => setShowPage(true)}>Inside</button>
                </div>
              )}
              <div className="inv-meta">
                Chapter {item.chapter}{chapterInfo?.subtitle && ` · ${chapterInfo.subtitle}`}
              </div>
              <h3 className="inv-name">{item.name}</h3>
              <RichText className="inv-text" headingClassName="inv-subhead" paragraphs={INVENTORY_TEXT[selected] ?? []} />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
