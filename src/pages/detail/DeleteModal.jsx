import React, { useEffect } from 'react'
import CoverArt from '../../components/CoverArt'
import Button from '../../components/Button'
import './DeleteModal.css'

const DeleteModal = ({ record, deleting, error, onCancel, onConfirm }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const month = Number(record.date.slice(5, 7))
  const date = Number(record.date.slice(8, 10))

  return (
    <div className='delete-overlay' onClick={onCancel}>
      <div
        className='delete-modal'
        role='dialog'
        aria-modal='true'
        aria-labelledby='delete-title'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='delete-preview'>
          <CoverArt mood={record.mood} coverUrl={record.coverUrl} photoUrl={record.photoUrl} size={52} radius={10} lp={false} />
          <span className='delete-preview-text'>
            <span className='delete-preview-song'>{record.song}</span>
            <span className='delete-preview-sub'>{record.artist} · {month}월 {date}일</span>
          </span>
        </div>

        <h2 id='delete-title' className='delete-title'>이 기록을 삭제할까요?</h2>
        <p className='delete-desc'>사진과 이야기가 함께 지워지고 되돌릴 수 없어요.</p>

        {error && <p className='delete-error' role='alert'>{error}</p>}

        <div className='delete-actions'>
          <Button variant='secondary' onClick={onCancel} disabled={deleting}>취소</Button>
          <Button variant='danger' onClick={onConfirm} disabled={deleting}>{deleting ? '삭제하는 중…' : '삭제'}</Button>
        </div>
      </div>
    </div>
  )
}

export default DeleteModal