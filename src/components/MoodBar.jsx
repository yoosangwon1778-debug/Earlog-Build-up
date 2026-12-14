import { MOODS } from '../constants/taxonomy'
import './MoodBar.css'

// counts = { CALM: 5, FLUTTER: 2, ... } → 분위기 5줄 막대
// 가장 많은 분위기가 막대 100%, 나머지는 그 비율
const MoodBar = ({ counts }) => {
    const max = Math.max(...MOODS.map((m) => counts[m.id] || 0), 1)
    return (
        <ul className='mood-bar'>
            {MOODS.map((m) => {
                const count = counts[m.id] || 0
                return (
                    <li key={m.id} className='mood-bar-row'>
                        <span className='mood-bar-label'>{m.label}</span>
                        <span className='mood-bar-track'>
                            <span
                                className='mood-bar-fill'
                                style={{ width: `${(count / max) * 100}%`, background: m.a }}
                            />
                        </span>
                        <span className='mood-bar-count'>{count}</span>
                    </li>
                )
            })}
        </ul>
    )
}

export default MoodBar
