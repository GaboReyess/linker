import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Categories from './pages/category/Categories'
import CreateCategory from './pages/category/CreateCategory'
import Navbar from './components/Navbar'
import { useEffect, useState } from 'react'
import { supabase } from './services/supabaseClient'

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
      {session && <Navbar />}
      <Routes>
        <Route path="/login" element={!session ? <Login onLogin={() => window.location.href = '/'} /> : <Navigate to="/" />} />
        <Route path="/" element={session ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/categories/create" element={session ? <CreateCategory /> : <Navigate to="/login" />} />
        <Route path="/categories" element={session ? <Categories /> : <Navigate to="/login" />} />
        <Route path="/profile" element={session ? <Profile /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  )
}
