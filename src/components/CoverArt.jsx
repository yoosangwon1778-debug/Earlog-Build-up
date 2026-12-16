import React from 'react'
import { MOODS } from '../constants/taxonomy'
import './CoverArt.css'

const CoverArt = ({ mood, coverUrl = '', photoUrl = '', size = 44, radius = 8, lp = true, children }) => {
    const moodInfo = MOODS.find((m)=>m.id===mood) || MOODS[0]
    const image = coverUrl || photoUrl
    const background = image
    ? `center / cover no-repeat url(${image})`
    : `linear-gradient(135deg, ${moodInfo.a}, ${moodInfo.b})`
        return (
        <div 
        className='cover-art'
        style={{width:size, height:size, borderRadius:radius, background}}>
            {lp && !image && <span className='cover-lp'></span>}
            {children}
        </div>
    )
}

export default CoverArt