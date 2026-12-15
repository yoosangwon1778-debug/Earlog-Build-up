import React from 'react'
import './StatCards.css'

const StatCards = ({ total, since, streak, best, topMood, topMoodCount }) => {
  return (
    <div className='stat-cards'>
      <div className='stat-card'>
        <p className='stat-card-label'>총 기록한 곡</p>
        <p className='stat-card-num'>{total}</p>
        <p className='stat-card-sub'>{since}</p>
      </div>

      <div className='stat-card'>
        <p className='stat-card-label'>연속 기록</p>
        <p className='stat-card-num'>
          {streak}
          <span className='stat-card-unit'> 일</span>
        </p>
        <p className='stat-card-sub'>최고 기록 {best}일</p>
      </div>

      <div className='stat-card'>
        <p className='stat-card-label'>가장 많은 분위기</p>
        {total === 0 ? (
          <>
            <p className='stat-card-num'>–</p>
            <p className='stat-card-sub'>아직 기록이 없어요</p>
          </>
        ) : (
          <>
            <p className='stat-card-mood'>
              <span className='stat-card-dot' style={{ backgroundColor: topMood.a }} />
              {topMood.label}
            </p>
            <p className='stat-card-sub'>{total}곡 중 {topMoodCount}곡</p>
          </>
        )}
      </div>
    </div>
  )
}

export default StatCards