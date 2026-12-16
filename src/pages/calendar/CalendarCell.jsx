import { Link } from 'react-router-dom'
import CoverArt from '../../components/CoverArt'
import './CalendarCell.css'

const CalendarCell = ({ cell, record, isToday }) => {
    const day = cell.date.getDate()
    let className = 'calendar-cell'
    if (!cell.inMonth) className += ' is-other'
    if (cell.inMonth && cell.date.getDay() === 0) className += ' is-sunday'

    if (record) {
        return (
            <li className={`${className} has-record`}>
                <Link to={`/record/${record.date}`} className='cell-link'>
                    <CoverArt mood={record.mood} coverUrl={record.coverUrl} photoUrl={record.photoUrl} size='100%' radius={14}>
                        <span className='cell-badge'>{day}</span>
                        <div className='cell-caption'>
                            <strong className='cell-song'>{record.song}</strong>
                            <span className='cell-artist'>{record.artist}</span>
                        </div>
                    </CoverArt>
                </Link>
            </li>
        )
    }

    if (isToday) {
        return (
            <li className={`${className} is-today`}>
                <div className='cell-today-head'>
                    <span className='calendar-day'>{day}</span>
                    <span className='cell-today-badge'>오늘</span>
                </div>
                <Link to='/write' className='cell-today-add'>+ 기록하기</Link>
            </li>
        )
    }

    return (
        <li className={className}>
            <span className='calendar-day'>{day}</span>
        </li>
    )
}

export default CalendarCell