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
                        {record.dayCount > 1 && (
                            <span className='cell-more' aria-label={`이날 ${record.dayCount}곡`}>+{record.dayCount - 1}</span>
                        )}
                        <div className='cell-caption'>
                            <strong className='cell-song'>{record.song}</strong>
                            <span className='cell-artist'>{record.artist}</span>
                        </div>
                    </CoverArt>
                </Link>
            </li>
        )
    }

    // 이번 달 빈 날: 평소엔 숫자(+ 오늘 배지)만, 마우스를 올리면 테두리 · 배경 + 기록하기 버튼 (CSS :hover)
    if (cell.inMonth) {
        return (
            <li className={`${className} is-empty`}>
                <div className='cell-head'>
                    <span className='calendar-day'>{day}</span>
                    {isToday && <span className='cell-today-badge'>오늘</span>}
                </div>
                <Link to={`/write?date=${cell.key}`} className='cell-add'>+ 기록하기</Link>
            </li>
        )
    }

    // 앞뒤 달의 흐린 날짜는 숫자만
    return (
        <li className={className}>
            <span className='calendar-day'>{day}</span>
        </li>
    )
}

export default CalendarCell