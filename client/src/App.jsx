import React from 'react'
import { Route, Routes } from "react-router-dom"
import PadanteyWaitlist from './PadanteyWaitlist'
import Admin from './Admin'

const App = () => {
  return (
    <Routes>
      <Route  path='/' element={<PadanteyWaitlist/>} />
      <Route path="/admin/111/view/waitlist" element={<Admin/>} />
    </Routes>

  )
}

export default App