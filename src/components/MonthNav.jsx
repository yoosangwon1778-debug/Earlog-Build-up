import { ChevronLeft, ChevronRight } from 'lucide-react'  
import './MonthNav.css'
const MonthNav = ({ year, month, onPrev, onNext }) => {   
  return (
    <div className='month-nav'>
      <button type='button' className='month-nav-btn' onClick={onPrev} aria-label='이전 달'>
        <ChevronLeft size={20} />
      </button>
      <h1 className='month-nav-title'>
        {year}. {String(month).padStart(2, '0')}           
      </h1>
      <button type='button' className='month-nav-btn' onClick={onNext} aria-label='다음 달'>
        <ChevronRight size={20} />
      </button>
    </div>
  )
}

export default MonthNav