import React, { useRef, useState } from 'react'
import { ImageIcon } from 'lucide-react'
import Button from '../../components/Button'
import { shrinkImage } from '../../lib/image'
import './PhotoDrop.css'

const MAX_SIZE = 10 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png']

const PhotoDrop = ({ value, onPick, onRemove, onReading, serverError }) => {
  const readRef = useRef(0)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')

  const readFile = async (file) => {
    if (!file) return
    if (!TYPES.includes(file.type)) {
      setError('JPG나 PNG 사진만 올릴 수 있어요')
      return
    }
    if (file.size > MAX_SIZE) {
      setError('10MB 이하 사진만 올릴 수 있어요')
      return
    }
    setError('')
    readRef.current += 1
    const read = readRef.current
    onReading(true)
    try {
      const blob = await shrinkImage(file)
      if (read === readRef.current) onPick(blob)
    } catch {
      if (read === readRef.current) setError('사진을 읽지 못했어요. 다른 사진으로 해 주세요')
    }
    if (read === readRef.current) onReading(false)
  }

  const removePhoto = () => {
    readRef.current += 1
    setError('')
    onReading(false)
    onRemove()
  }

  const onFileChange = (e) => {
    readFile(e.target.files[0])
    e.target.value = ''
  }

  const onDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    readFile(e.dataTransfer.files[0])
  }

  const boxClass = `photo-drop-box${isDragging ? ' is-dragging' : ''}${value ? ' has-photo' : ''}`

  return (
    <div className='photo-drop'>
      <label
        className={boxClass}
        onDragOver={onDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
      >
        <input
          type='file'
          className='photo-drop-input'
          accept='image/jpeg, image/png'
          onChange={onFileChange}
        />
        {value ? (
          <img className='photo-drop-img' src={value} alt='올린 장면 사진' />
        ) : (
          <>
            <svg className='photo-drop-rings' viewBox='0 0 200 200' aria-hidden='true'>
              <circle cx='100' cy='100' r='96' />
              <circle cx='100' cy='100' r='70' />
              <circle cx='100' cy='100' r='44' />
            </svg>
            <span className='photo-drop-icon'>
              <ImageIcon size={30} strokeWidth={1.8} />
            </span>
            <strong className='photo-drop-title'>그 노래를 들은 장면을 올려 주세요</strong>
            <span className='photo-drop-sub'>끌어오거나 클릭해서 올리기 · JPG, PNG, 10MB 이하</span>
          </>
        )}
      </label>

      {(error || serverError) && <p className='photo-drop-error' role='alert'>{error || serverError}</p>}

      {value && (
        <Button variant='secondary' onClick={removePhoto}>사진 빼기</Button>
      )}

      <p className='photo-drop-note'>
        달력 · 타임라인에는 앨범 커버가, 없으면 이 사진이 보여요. 둘 다 없으면 분위기 색으로 채워져요.
      </p>
    </div>
  )
}

export default PhotoDrop