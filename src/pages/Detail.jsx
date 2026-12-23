import React, { useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useRecords } from '../contexts/RecordsContext'
import { fromDateKey } from '../lib/date'
import { recordsOn } from '../lib/records'
import { isSameArtist, toArtistName } from '../lib/artist'
import DetailCard from './detail/DetailCard'
import OtherRecords from './detail/OtherRecords'
import './Detail.css'

const shortDate = (key) => key.slice(5).replace('-', '.')

const Detail = () => {
    const { records } = useRecords()
    const { date } = useParams()
    const navigate = useNavigate()
    const location = useLocation()
    const focusId = location.state?.focusId // 방금 저장한 기록 id (쓰기 화면에서 넘어옴)

    // 그날 기록 전부: 먼저 등록한 곡이 맨 위, 추가한 곡이 아래로 쌓임
    const dayRecords = recordsOn(records, date)

    // 방금 저장한 카드가 아래쪽이면 그 카드까지 스크롤
    useEffect(() => {
        if (!focusId) return
        document.getElementById(`card-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, [focusId])

    if (dayRecords.length === 0) {
        return (
            <div className='detail-page'>
                <div className='detail-missing'>
                    <p>이 날짜에는 기록이 없어요</p>
                    <Link to='/calendar' className='detail-pill'>
                        <ArrowLeft size={16} />
                        달력으로
                    </Link>
                </div>
            </div>
        )
    }

    // 이전 · 다음은 기록이 있는 '날짜' 기준
    const days = [...new Set(records.map((r) => r.date))].toSorted()
    const index = days.indexOf(date)
    const prev = days[index - 1]
    const next = days[index + 1]
    const day = fromDateKey(date)
    const month = day.getMonth() + 1

    // 그날 곡들의 가수마다 "○○의 다른 기록" (그날 기록은 빼고)
    const artists = [...new Set(dayRecords.map((r) => toArtistName(r.artist)))]
    const otherGroups = artists
        .map((artist) => ({
            artist,
            list: records
                .filter((r) => isSameArtist(r.artist, artist) && r.date !== date)
                .toSorted((a, b) => a.date.localeCompare(b.date)),
        }))
        .filter((g) => g.list.length > 0)

    // 카드를 지웠을 때: 그날 마지막 곡이었으면 달력으로, 아니면 이 화면 그대로
    const handleDeleted = () => {
        if (dayRecords.length === 1) {
            navigate('/calendar', { state: { year: day.getFullYear(), month } })
        }
    }

    return (
        <div className='detail-page'>
            <div className='detail-top'>
                <Link
                    to='/calendar'
                    state={{ year: day.getFullYear(), month }}
                    className='detail-pill'
                >
                    <ArrowLeft size={16} />
                    {month}월 달력
                </Link>

                <div className='detail-nav'>
                    {prev ? (
                        <Link to={`/record/${prev}`} className='detail-pill detail-num' aria-label={`이전 기록, ${shortDate(prev)}`}>
                            <ChevronLeft size={16} />
                            {shortDate(prev)}
                        </Link>
                    ) : (
                        <span className='detail-pill is-disabled'>
                            <ChevronLeft size={16} />
                            이전 기록 없음
                        </span>
                    )}

                    {next ? (
                        <Link to={`/record/${next}`} className='detail-pill detail-num' aria-label={`다음 기록, ${shortDate(next)}`}>
                            {shortDate(next)}
                            <ChevronRight size={16} />
                        </Link>
                    ) : (
                        <span className='detail-pill is-disabled'>
                            다음 기록 없음
                            <ChevronRight size={16} />
                        </span>
                    )}
                </div>
            </div>

            {dayRecords.length > 1 && (
                <p className='detail-count'>이날 기록한 곡 <span className='detail-count-num'>{dayRecords.length}</span></p>
            )}

            {dayRecords.map((r) => (
                <DetailCard key={r.id} record={r} onDeleted={handleDeleted} />
            ))}

            {/* 같은 날짜로 쓰기 화면을 열어서, 저장하면 위 카드 아래에 하나 더 쌓임 */}
            <Link to={`/write?date=${date}`} className='detail-add'>
                <Plus size={18} aria-hidden='true' />
                이날 들은 곡 추가하기
            </Link>

            {otherGroups.map((g) => (
                <OtherRecords key={g.artist} artist={g.artist} records={g.list} />
            ))}
        </div>
    )
}

export default Detail
