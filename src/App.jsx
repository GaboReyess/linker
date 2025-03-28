import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Categories from './pages/category/Categories'
import CreateCategory from './pages/category/CreateCategory'
import Sidebar from './components/Sidebar'
import { useEffect, useState } from 'react'
import { supabase } from './services/supabaseClient'
import { Box } from '@mui/material'


export default function App() {
  const [session, setSession] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => {
      listener?.subscription.unsubscribe()
    }
  }, [])

  return (
    <Router>
    {session && <Sidebar />}

    <Box sx={{ marginLeft: session ? 10 : 0, padding: 2 }}>
      <Routes>
        <Route path="/login" element={!session ? <Login onLogin={() => window.location.href = '/'} /> : <Navigate to="/" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={session ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/categories/create" element={session ? <CreateCategory /> : <Navigate to="/login" />} />
        <Route path="/categories" element={session ? <Categories /> : <Navigate to="/login" />} />
        <Route path="/profile" element={session ? <Profile /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      </Box>
    </Router>
  )
}
