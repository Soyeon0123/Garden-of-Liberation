import './InventoryPage.css'

// ─────────────────────────────────────────────────────────────
// InventoryButton — 3D 공간 왼쪽 위의 "Inventory" 버튼
//   newCount: 아직 안 열어 본 새 아이템 수 (0 이면 표시 없음)
//   위치를 바꾸려면 InventoryPage.css 의 .inv-button 의 top / left
// ─────────────────────────────────────────────────────────────

export default function InventoryButton({ onClick, newCount = 0, total, collected }) {
  return (
    <button type="button" className="inv-button" onClick={onClick} aria-label="Open inventory">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" />
        <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" />
      </svg>
      <span>Inventory</span>
      {total != null && <span className="inv-button-count">{collected}/{total}</span>}
      {newCount > 0 && <span className="inv-badge">{newCount}</span>}
    </button>
  )
}
