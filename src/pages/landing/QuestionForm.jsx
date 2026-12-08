import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import Chip from '../../components/Chip'
import { MOODS } from '../../constants/moods'
import './QuestionForm.css'

// 랜딩의 "오늘 뭐 들었어?" 입력창. 실제로 저장하지 않고 회원가입으로 보냄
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
