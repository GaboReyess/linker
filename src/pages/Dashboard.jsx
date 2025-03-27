import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'

export default function Dashboard() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session?.user) {
        setUser(session.user)
      } else {
        window.location.href = '/login' // Redirecciona si no hay sesión
      }
    }

    getUser()
  }, [])

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Panel de Enlaces</h2>
      {user && (
        <div className="alert alert-success">
          Bienvenido <strong>{user.email}</strong>
        </div>
      )}
      <p>Aquí podrás gestionar tus enlaces y personalizar tu perfil.</p>
      {/* Aquí más adelante: lista de enlaces, botón "Agregar", etc. */}
    </div>
  )
}
