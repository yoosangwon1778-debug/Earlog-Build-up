// 랜딩 2 · 6. "오늘 뭐 들었어?" 입력창 + 분위기 칩 (히어로 · 시작하기에서 같이 씀)
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import Chip from '../../components/Chip'
import { MOODS } from '../../constants/taxonomy'
import './QuestionForm.css'

const QuestionForm = ({ id, label, defaultValue = '', placeholder = '', buttonText, showMoods = false }) => {
    const navigate = useNavigate()
    const [mood, setMood] = useState('CALM')
    const moodInfo = MOODS.find((m) => m.id === mood)

    const onSubmit = (e) => {
        e.preventDefault()
        navigate('/signup')
    }

    return (
        <form className='question-form' onSubmit={onSubmit}>
            {label && <label className='question-label' htmlFor={id}>{label}</label>}
            <div className='question-field'>
                <input
                    id={id}
                    type='text'
                    defaultValue={defaultValue}
                    placeholder={placeholder}
                    aria-label={label ? undefined : placeholder}
                />
                <Button type='submit'>{buttonText}</Button>
            </div>
            {showMoods && (
                <div className='question-moods' style={{ '--chip-on': moodInfo.a }}>
                    {MOODS.map((m) => (
                        <Chip
                            key={m.id}
                            variant='filter'
                            selected={m.id === mood}
                            onClick={() => setMood(m.id)}
                        >
                            {m.label}
                        </Chip>
                    ))}
                </div>
            )}
        </form>
    )
}

export default QuestionForm
