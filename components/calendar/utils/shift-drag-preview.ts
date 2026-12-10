
type ShiftDragPreviewData = {
  categoryName: string
  categoryColor: string
  roleName?: string | null
  date: string
  isOpen: boolean
}

export function setShiftDragPreview(
  dataTransfer: DataTransfer,
  data: ShiftDragPreviewData,
) {
  const preview = document.createElement('div')

  Object.assign(preview.style, {
    position: 'fixed',
    top: '-1000px',
    left: '-1000px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    padding: '8px 12px',
    borderRadius: '6px',
    border: `1px solid ${data.categoryColor}`,
    borderLeft: `4px solid ${data.categoryColor}`,
    backgroundColor: '#171717',
    color: '#f5f5f5',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '12px',
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
    boxShadow: '0 4px 12px #00000040',
  })

  const heading = document.createElement('div')

  heading.textContent = data.roleName
    ? `${data.roleName}: ${data.categoryName}`
    : data.categoryName

  heading.style.fontWeight = '600'

  const details = document.createElement('div')

  details.textContent = data.isOpen
    ? `Open · ${data.date}`
    : data.date

  details.style.fontSize = '11px'
  details.style.color = '#a3a3a3'

  preview.append(heading, details)

  document.body.appendChild(preview)

  dataTransfer.setDragImage(preview, 12, 12)

  requestAnimationFrame(() => {
    preview.remove()
  })
}
