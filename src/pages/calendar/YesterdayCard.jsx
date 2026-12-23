import { Plus, Music } from 'lucide-react'
import Button from '../../components/Button'
import CoverArt from '../../components/CoverArt'
import Chip from '../../components/Chip'
import { formatKoreanDate } from '../../lib/date'
import './YesterdayCard.css'

const WAVE = [10, 18, 12, 24, 16, 20, 10, 22, 14, 8, 12, 16, 10, 20, 12, 8, 14, 18, 10, 12, 8, 16, 10, 12, 8, 6]
const WAVE_ON = 10

const YesterdayCard = ({ record, count = 0, date }) => {
  const label = `${count > 1 ? `어제 들은 ${count}곡` : '어제의 한 곡'} · ${formatKoreanDate(date)}`

  if (!record) {
    return (
      <section className='yesterday-card'>
        <div className='yesterday-empty-cover'>
          <Music size={40} />
        </div>
        <div className='yesterday-info'>
          <p className='yesterday-label'>{label}</p>
          <h2 className='yesterday-empty-title'>어제는 기록이 없어요</h2>
          <p className='yesterday-artist'>오늘 들은 노래부터 남겨 볼까요?</p>
          <div className='yesterday-actions'>
            <Button to='/write'><Plus size={18} /> 오늘의 노래 기록하기</Button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className='yesterday-card'>
      <CoverArt mood={record.mood} coverUrl={record.coverUrl} photoUrl={record.photoUrl} size={200} radius={16} />
      <div className='yesterday-info'>
        <p className='yesterday-label'>{label}</p>
        <h2 className='yesterday-song'>{record.song}</h2>
        <p className='yesterday-artist'>{record.artist}</p>
        <div className='yesterday-chips'>
          <Chip variant='mood' mood={record.mood} />
          <Chip>{record.region} · {record.genre}</Chip>
        </div>
        <div className='yesterday-wave' aria-hidden='true'>
          {WAVE.map((h, i) => (
            <span
              key={i}
              className={i < WAVE_ON ? 'wave-bar is-on' : 'wave-bar'}
              style={{ height: h }}
            />
          ))}
        </div>
        <div className='yesterday-actions'>
          <Button to='/write'><Plus size={18} /> 오늘의 노래 기록하기</Button>
          <Button variant='secondary' to={`/record/${record.date}`}>어제 기록 보기</Button>
        </div>
      </div>
    </section>
  )
}

export default YesterdayCard