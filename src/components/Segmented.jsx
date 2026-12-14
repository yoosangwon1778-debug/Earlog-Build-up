import { NavLink } from 'react-router-dom'
import './Segmented.css'

const Segmented = ({ items }) => {
  return (
    <nav className='segmented'>
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} className='segmented-item'>
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export default Segmented