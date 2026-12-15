import React from 'react'
import {Outlet} from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useRecords } from '../contexts/RecordsContext'
import './AppLayout.css'

const AppLayout = () => {
  const { saveFailed } = useRecords()

  return (
    <div className='app-layout'>
        <Sidebar/>
        <main className='app-main'>
            {saveFailed && (
              <p className='app-save-error' role='alert'>
                저장 공간이 가득 차서 마지막 변경을 저장하지 못했어요. 새로고침하면 사라질 수 있으니, 사진이 있는 기록을 몇 개 정리해 주세요.
              </p>
            )}
            <Outlet/>
        </main>
    </div>
  )
}

export default AppLayout