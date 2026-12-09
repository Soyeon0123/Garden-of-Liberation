import { useEffect, useState } from 'react'
import { ITEMS } from '../../story/assets'
import { INVENTORY_CHAPTERS, INVENTORY_TEXT } from '../../story/inventory'
import RichText from '../common/RichText'
import './InventoryPage.css'

// ─────────────────────────────────────────────────────────────
// InventoryPage — 인벤토리 (두 단계)
//   ① 3×3 작은 창 : 아이콘 아래에 뜨는 빠른 확인용 (줄 = 챕터, 못 모은 칸은 실루엣 + ?)
//   ② 상세 페이지 : 칸을 누르면 화면을 꽉 채워 큰 그림 + 설명
//        속지가 있는 책(chp1_1_2, chp2_1_2)은 그림 양옆 화살표로 넘김
//        그림을 누르면 더 크게 (확대 보기)
//   Esc : 확대 → 상세 → 작은 창 순서로 하나씩 닫힘
// ─────────────────────────────────────────────────────────────

const ALL_IDS = Object.keys(ITEMS)
const pagesOf = (item) => [item.image, item.page].filter(Boolean)

export default function InventoryPage({ collected = [], onClose }) {
  const [detailId, setDetailId] = useState(null)
  const [pageIdx,  setPageIdx]  = useState(0)
  const [zoom,     setZoom]     = useState(false)

  const has   = (id) => collected.includes(id)
  const owned = ALL_IDS.filter(has)                      // 상세 페이지의 이전/다음 순서 (3×3 칸 순서)
  const item  = detailId ? ITEMS[detailId] : null
  const pages = item ? pagesOf(item) : []

  const openDetail = (id) => { setDetailId(id); setPageIdx(0); setZoom(false) }
  const closeDetail = () => { setDetailId(null); setZoom(false) }
  const flip = (dir) => setPageIdx((i) => (i + dir + pages.length) % pages.length)
  const step = (dir) => {
    const i = owned.indexOf(detailId)
    openDetail(owned[(i + dir + owned.length) % owned.length])
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (zoom) setZoom(false)
        else if (detailId) closeDetail()
        else onClose?.()
      }
      if (!detailId) return
      if (e.key === 'ArrowRight' && pages.length > 1) flip(1)
      if (e.key === 'ArrowLeft'  && pages.length > 1) flip(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom, detailId, pages.length, onClose])

  // ── ② 상세 페이지 ──
  if (item) {
    const chapterInfo = INVENTORY_CHAPTERS.find((c) => c.chapter === item.chapter)
    const hasPages = pages.length > 1
    return (
      <div className="inv-detail-page" role="dialog" aria-label={item.name}>
        <header className="inv-detail-bar">
          <button type="button" className="inv-back" onClick={closeDetail}>← Inventory</button>
          <div className="inv-detail-meta">
            Chapter {item.chapter}{chapterInfo?.subtitle && <span> · {chapterInfo.subtitle}</span>}
          </div>
          <div className="inv-detail-nav">
            {owned.length > 1 && <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous item">‹</button>
              <span>{owned.indexOf(detailId) + 1} / {owned.length}</span>
              <button type="button" onClick={() => step(1)} aria-label="Next item">›</button>
            </>}
            <button type="button" className="inv-x" onClick={onClose} aria-label="Close inventory">×</button>
          </div>
        </header>

        <div className="inv-detail-body" key={detailId}>
          {/* 왼쪽: 큰 그림 */}
          <div className="inv-stage">
            <button type="button" className="inv-stage-img" onClick={() => setZoom(true)} aria-label="Enlarge image">
              <img key={pageIdx} src={pages[pageIdx]} alt={item.name} draggable={false} />
            </button>
            {hasPages && <>
              <button type="button" className="inv-arrow is-left"  onClick={() => flip(-1)} aria-label="Previous page">‹</button>
              <button type="button" className="inv-arrow is-right" onClick={() => flip(1)}  aria-label="Next page">›</button>
              <div className="inv-pageinfo">{pageIdx === 0 ? 'Cover' : 'Inside'} · {pageIdx + 1} / {pages.length}</div>
            </>}
            <div className="inv-zoomhint">Click the image to enlarge</div>
          </div>

          {/* 오른쪽: 설명 */}
          <article className="inv-read">
            <h2 className="inv-read-name">{item.name}</h2>
            <RichText className="inv-read-text" headingClassName="inv-read-subhead" paragraphs={INVENTORY_TEXT[detailId] ?? []} />
          </article>
        </div>

        {/* 확대 보기 */}
        {zoom && (
          <div className="inv-zoom" onClick={() => setZoom(false)}>
            <img src={pages[pageIdx]} alt={item.name} draggable={false} />
            {hasPages && <>
              <button type="button" className="inv-arrow is-left"  onClick={(e) => { e.stopPropagation(); flip(-1) }} aria-label="Previous page">‹</button>
              <button type="button" className="inv-arrow is-right" onClick={(e) => { e.stopPropagation(); flip(1) }}  aria-label="Next page">›</button>
            </>}
            <div className="inv-zoom-close">Click anywhere to close</div>
          </div>
        )}
      </div>
    )
  }

  // ── ① 3×3 작은 창 ──
  return (
    <>
      <div className="inv-backdrop" onClick={onClose} />
      <div className="inv-panel" role="dialog" aria-label="Inventory">
        <header className="inv-panel-head">
          <span>Inventory</span>
          <span className="inv-count">{collected.length} / {ALL_IDS.length}</span>
        </header>
        {INVENTORY_CHAPTERS.map(({ chapter }) => (
          <div key={chapter} className="inv-row">
            <div className="inv-row-label">{chapter}</div>
            {ALL_IDS.filter((id) => ITEMS[id].chapter === chapter).map((id) => {
              const ok = has(id)
              return (
                <button
                  key={id}
                  type="button"
                  className={`inv-slot${ok ? '' : ' is-locked'}`}
                  onClick={() => ok && openDetail(id)}
                  disabled={!ok}
                  title={ok ? ITEMS[id].name : 'Not collected yet'}
                >
                  <img src={ITEMS[id].image} alt={ok ? ITEMS[id].name : ''} draggable={false} />
                  {!ok && <span className="inv-slot-q">?</span>}
                </button>
              )
            })}
          </div>
        ))}
        <p className="inv-panel-hint">{collected.length ? 'Click an item to read more' : 'Items you find will appear here'}</p>
      </div>
    </>
  )
}
