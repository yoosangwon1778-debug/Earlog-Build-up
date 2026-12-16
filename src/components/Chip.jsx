// 6
import './Chip.css'

const Chip = ({ selected = false, onClick, children }) => {
  return (
    <button
      type='button'
      className={`chip chip-filter${selected ? ' is-selected' : ''}`}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export default Chip
