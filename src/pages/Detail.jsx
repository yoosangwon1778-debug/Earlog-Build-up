import React, { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DeleteModal from './detail/DeleteModal'
import { ArrowLeft, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { useRecords } from '../contexts/RecordsContext'
import { fromDateKey, formatHeadDate, toStamp } from '../lib/date'
import { MOODS } from '../constants/taxonomy'
import DetailPhoto from './detail/DetailPhoto'
import Chip from '../components/Chip'
import Button from '../components/Button'
import OtherRecords from './detail/OtherRecords'
import MusicPlayer from './detail/MusicPlayer'
import { toWatchUrl } from '../lib/youtube'
import { isSameArtist, toArtistName } from '../lib/artist'
import './Detail.css'

const shortDate = (key) => key.slice(5).replace('-', '.')
const stamp = (iso) =>
    `${Number(iso.slice(5, 7))}월 ${Number(iso.slice(8, 10))}일 ${iso.slice(11, 16)}`

const Detail = () => {
    const { records, saveRecord, deleteRecord } = useRecords()
    const { date } = useParams()
    const [showDelete, setShowDelete] = useState(false)
    const [videoBox, setVideoBox] = useState(null) // 전곡 영상이 들어갈 왼쪽 빈 상자
    const [videoOn, setVideoOn] = useState(false) // true면 커버 대신 영상
    const navigate = useNavigate()
    const sorted = records.toSorted((a, b) => a.date.localeCompare(b.date))
    const index = sorted.findIndex((r) => r.date === date)
    const record = sorted[index]

    if (!record) {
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

    const prev = sorted[index - 1]
    const next = sorted[index + 1]
    const day = fromDateKey(record.date)
    const month = day.getMonth() + 1
    const moodInfo = MOODS.find((m) => m.id === record.mood) || MOODS[0]
    const others = records
        .filter((r) => isSameArtist(r.artist, record.artist) && r.date !== record.date)
        .toSorted((a, b) => a.date.localeCompare(b.date))
    const handleDelete = () => {
        setShowDelete(false)
        navigate('/calendar', { state: { year: day.getFullYear(), month } })
        deleteRecord(record.date)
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
                        <Link to={`/record/${prev.date}`} className='detail-pill detail-num' aria-label={`이전 기록, ${shortDate(prev.date)}`}>
                            <ChevronLeft size={16} />
                            {shortDate(prev.date)}
                        </Link>
                    ) : (
                        <span className='detail-pill is-disabled'>
                            <ChevronLeft size={16} />
                            이전 기록 없음
                        </span>
                    )}

                    {next ? (
                        <Link to={`/record/${next.date}`} className='detail-pill detail-num' aria-label={`다음 기록, ${shortDate(next.date)}`}>
                            {shortDate(next.date)}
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

            <article className='detail-card'>
                <span
                    className='detail-glow'
                    style={{ background: `radial-gradient(circle, ${moodInfo.soft}, transparent 70%)` }}
                ></span>

                <div className='detail-left'>
                    {!videoOn && (
                        <DetailPhoto photoUrl={record.photoUrl} coverUrl={record.coverUrl} moodInfo={moodInfo} />
                    )}
                    {/* 유튜브 영상은 숨기면 안 돼서 커버 자리에 보여 줌. 안은 MusicPlayer가 채움 */}
                    <div ref={setVideoBox} className={`detail-video${videoOn ? ' is-on' : ''}`}></div>
                </div>

                <div className='detail-right'>
                    <p className='detail-date'>{formatHeadDate(day)}</p>

                    <div className='detail-title'>
                        <h1 className='detail-song'>{record.song}</h1>
                        <p className='detail-artist'>{record.artist}</p>
                    </div>

                    <div className='detail-chips'>
                        <span
                            className='detail-mood'
                            style={{ backgroundColor: moodInfo.soft, color: moodInfo.ink }}
                        >
                            <span className='detail-mood-dot' style={{ backgroundColor: moodInfo.a }}></span>
                            {moodInfo.label}
                        </span>
                        <Chip>{record.region} · {record.genre}</Chip>
                        {record.tags.map((tag) => (
                            <Chip key={tag} variant='tag'>{tag}</Chip>
                        ))}
                    </div>

                    {record.story?.trim() && (
                        <div className='detail-story'>
                            <p>{record.story}</p>
                        </div>
                    )}

                    <MusicPlayer
                        key={record.date}
                        musicUrl={record.musicUrl}
                        previewUrl={record.previewUrl}
                        song={record.song}
                        artist={record.artist}
                        onPickVideo={(video) => saveRecord({ ...record, musicUrl: toWatchUrl(video.id), updatedAt: toStamp(new Date()) })}
                        videoBox={videoBox}
                        onVideoShow={setVideoOn}
                    />

                    <p className='detail-stamp'>
                        작성 {stamp(record.createdAt)}
                        {record.updatedAt !== record.createdAt && ` · 수정 ${stamp(record.updatedAt)}`}
                    </p>

                    <div className='detail-actions'>
                        <Button variant='secondary' to={`/write?date=${record.date}`}>
                            <Pencil size={16} />
                            수정
                        </Button>
                        <Button variant='danger-outline' onClick={() => setShowDelete(true)}>
                            <Trash2 size={16} />
                            삭제
                        </Button>
                    </div>
                </div>
            </article>
            {others.length > 0 && <OtherRecords artist={toArtistName(record.artist)} records={others} />}
            {showDelete && (
                <DeleteModal
                    record={record}
                    onCancel={() => setShowDelete(false)}
                    onConfirm={handleDelete}
                />
            )}
        </div>
    )
}

export default Detail