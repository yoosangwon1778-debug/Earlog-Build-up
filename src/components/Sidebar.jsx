import { useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Plus, Calendar, List, User, CircleDot } from 'lucide-react'
import logo from '../assets/logo.svg'
import './Sidebar.css'
import { useRecords } from '../contexts/RecordsContext'
import { useAuth } from '../contexts/AuthContext'
import CoverArt from './CoverArt'

const Sidebar = () => {
  const { records, loading, loadError } = useRecords()
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const sendingRef = useRef(false)
  // 가장 최근 날짜, 같은 날이면 가장 나중에 등록한 곡
  const recent = [...records].sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || '').localeCompare(a.createdAt || ''))[0]

  const handleLogout = async () => {
    if (sendingRef.current) return
    setLogoutError('')
    sendingRef.current = true
    try {
      await logout()
    } catch (error) {
      setLogoutError(error.message)
    } finally {
      sendingRef.current = false
    }
  }

  return (
    <aside className='sidebar'>
      <Link to='/calendar' className='sidebar-logo'>
        <img src={logo} alt='Earlog' />
      </Link>
      <Link to='/write' className='sidebar-write'>
        <Plus size={18} /> 기록 쓰기
      </Link>

      <nav className="sidebar-nav">
        <p className="sidebar-label">내 기록</p>
        <ul>
          <li><NavLink to='/calendar'><Calendar size={18} />달력</NavLink></li>
          <li><NavLink to='/timeline'><List size={18} />타임라인</NavLink></li>
        </ul>

        <p className="sidebar-label">보관함</p>
        <ul>
          <li><NavLink to='/artists'><User size={18} />가수별</NavLink></li>
          <li><NavLink to='/genres'><CircleDot size={18} />장르별</NavLink></li>
        </ul>
      </nav>

      <div className="sidebar-bottom">
        {!loading && !loadError && (recent ? (
          <Link to={`/record/${recent.date}`} className='recent-card'>
            <CoverArt mood={recent.mood} coverUrl={recent.coverUrl} photoUrl={recent.photoUrl} size={44} lp={false} />
            <div>
              <p className="recent-label">최근 기록 · {recent.date.slice(5).replace('-', '.')}</p>
              <p className="recent-song">{recent.song}</p>
              <p className="recent-artist">{recent.artist}</p>
            </div>
          </Link>
        ) : (
          <Link to='/write' className='recent-card recent-empty'>
            <div>
              <p className="recent-label">아직 기록이 없어요</p>
              <p className="recent-song">오늘의 노래를 남겨 볼까요?</p>
            </div>
          </Link>
        ))}

        {logoutError && <p className='logout-error' role='alert'>{logoutError}</p>}
        <div className="profile-row">
          <Link to='/profile' className='profile-link'>
            <span className="profile-avatar">{[...user.nickname][0]}</span>
            <span className="profile-name">{user.nickname}님</span>
          </Link>
          <button type='button' className='logout-btn' onClick={handleLogout}>로그아웃</button>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar