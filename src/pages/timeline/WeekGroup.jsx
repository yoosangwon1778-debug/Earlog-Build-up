import React from 'react'
import RecordCard from './RecordCard'
import './WeekGroup.css'

const WeekGroup = ({ label, range, records }) => {
  return (
    <section className='week-group'>
      <div className='week-group-head'>
        <h2 className='week-group-title'>{label || range}</h2>
        {label && <span className='week-group-range'>{range}</span>}
      </div>
      {records.map((r) => (
        <RecordCard key={r.id} record={r} />
      ))}
    </section>
  )
}

export default WeekGroup