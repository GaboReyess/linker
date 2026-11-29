import { useState, useEffect } from 'react'
import { supabase } from '../services/supabaseClient'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)

  // Traer el usuario autenticado
  useEffect(() => {
    document.title =' Linker | Dashboard'
    const getUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session?.user) {
        setUser(session.user)
      } else {
        window.location.href = '/login'
      }
    }

    getUser()
  }, [])

  // Traer el perfil asociado al usuario
  useEffect(() => {
    const getUserProfile = async () => {
      if (!user) return

      const { data, error } = await supabase
        .from('profiles')
        .select('id, name, lastname, phone_number')
        .eq('id', user.id)
        .single()

      if (error) {
        console.error('❌ Error al obtener el perfil:', error)
        return
      }

      setProfile(data)
    }

    getUserProfile()
  }, [user])

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Panel de Enlaces</h2>

      {user && profile && (
        <div className="alert alert-success d-flex align-items-center gap-3">
          {profile.photo_url && (
            <img
              src={profile.photo_url}
              alt="Foto de perfil"
              className="rounded-circle"
              style={{ width: '40px', height: '40px', objectFit: 'cover' }}
            />
          )}
          <span>
            Bienvenido <strong>{profile.name}</strong>
          </span>
        </div>
      )}

      <p>Aquí podrás gestionar tus enlaces y personalizar tu perfil.</p>
    </div>
  )
}
