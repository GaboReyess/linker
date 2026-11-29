import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'

export default function Navbar() {
  const [userName, setUserName] = useState(null)

  useEffect(() => {
    const getUserName = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('profiles')
        .select('name')
        .eq('id', user.id)
        .single()

      if (error) {
        console.error('❌ Error al obtener el nombre del usuario:', error)
        return
      }

      setUserName(data?.name || 'Perfil')
    }

    getUserName()
  }, [])

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light px-4">
      <Link className="navbar-brand" to="/">Linker</Link>

      <div className="ms-auto">
        <Link to="/profile" className="btn btn-outline-primary">
          {userName || 'Perfil'}
        </Link>
      </div>
    </nav>
  )
}
