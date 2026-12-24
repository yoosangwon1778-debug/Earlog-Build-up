import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Calendar from './pages/Calendar'
import Timeline from './pages/Timeline'
import Write from './pages/Write'
import Artists from './pages/Artists'
import Genres from './pages/Genres'
import Profile from './pages/Profile'
import AppLayout from './layouts/AppLayout'
import RequireAuth from './layouts/RequireAuth'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Detail from './pages/Detail'

const App = () => {
  return (
    <Routes>
      <Route path='/' element={<Landing />} />
      <Route path='/login' element={<Login />} />
      <Route path='/signup' element={<Signup />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path='/calendar' element={<Calendar />} />
          <Route path='/timeline' element={<Timeline />} />
          <Route path='/write' element={<Write />} />
          <Route path='/artists' element={<Artists />} />
          <Route path='/genres' element={<Genres />} />
          <Route path='/profile' element={<Profile />} />
          <Route path='/record/:date' element={<Detail />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App