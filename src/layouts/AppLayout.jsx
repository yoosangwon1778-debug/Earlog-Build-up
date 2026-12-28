import React from 'react'
import {Outlet} from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Button from '../components/Button'
import { useRecords } from '../contexts/RecordsContext'
import './AppLayout.css'

const AppLayout = () => {
  const { loading, loadError, reload } = useRecords()

  const renderPage = () => {
    if (loading) {
      return <p className='app-state app-loading' role='status'>기록을 불러오는 중이에요</p>
    }
    if (loadError) {
      return (
        <div className='app-state'>
          <p role='alert'>
            기록을 불러오지 못했어요. 저장한 기록이 사라진 것은 아니에요.
            <br />
            {loadError}
          </p>
          <Button onClick={reload}>다시 시도</Button>
        </div>
      )
    }
    return <Outlet/>
  }

  return (
    <div className='app-layout'>
        <Sidebar/>
        <main className='app-main'>{renderPage()}</main>
    </div>
  )
}

export default AppLayout
