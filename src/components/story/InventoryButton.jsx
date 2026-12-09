import './InventoryPage.css'

// ─────────────────────────────────────────────────────────────
// InventoryButton — 3D 공간 왼쪽 위 인벤토리 아이콘 (누르면 3×3 창 열기/닫기)
//   newCount: 아직 안 열어 본 새 아이템 수 (0 이면 표시 없음)
//   위치를 바꾸려면 InventoryPage.css 의 .inv-button 의 top / left
// ─────────────────────────────────────────────────────────────

export default function InventoryButton({ onClick, active = false, newCount = 0 }) {
  return (
    <button
      type="button"
      className={`inv-button${active ? ' is-active' : ''}`}
      onClick={onClick}
      aria-label={active ? 'Close inventory' : 'Open inventory'}
      title="Inventory"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" />
        <path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" />
      </svg>
      {newCount > 0 && !active && <span className="inv-badge">{newCount}</span>}
    </button>
  )
}
