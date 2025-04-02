import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabaseClient'

export default function Profile() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState({
    phone_number: '',
    photo_url: ''
  })
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    document.title = 'Linker | Perfil'
    const fetchData = async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError) {
        console.error('❌ Error obteniendo el usuario:', userError)
        setMessage('Error al obtener el usuario.')
        setLoading(false)
        return
      }

      console.log('✅ Usuario autenticado:', user)
      setUser(user)

      const { data, error } = await supabase
        .from('profiles')
        .select('phone_number, name, lastname')
        .eq('id', user.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('❌ Error obteniendo perfil:', error)
        setMessage('Error al obtener tu perfil.')
      } else if (data) {
        console.log('✅ Perfil obtenido:', data)
        setProfile(data)
      } else {
        console.log('⚠️ Perfil no encontrado, se mostrará vacío.')
      }

      setLoading(false)
    }

    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setProfile((prev) => ({ ...prev, [name]: value }))
    console.log(`📝 Cambió ${name}:`, value)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setMessage(null)

    const dataToSave = {
      id: user.id,
      ...profile
    }

    console.log('📤 Guardando datos en Supabase:', dataToSave)

    const { error } = await supabase.from('profiles').upsert(dataToSave)

    if (error) {
      console.error('❌ Error al guardar perfil:', error)
      setMessage(`Error: ${error.message}`)
    } else {
      console.log('✅ Perfil actualizado con éxito')
      setMessage('Perfil actualizado con éxito.')
    }
  }
  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="container mt-5" style={{ maxWidth: '600px' }}>
      <h2 className="mb-4">Perfil del usuario</h2>
      {loading ? (
        <p>Cargando...</p>
      ) : (
        <form onSubmit={handleSave}>
          <div className="mb-3">
            <label className="form-label">Correo electrónico</label>
            <input type="email" className="form-control" value={user.email} disabled />
          </div>

          <div className="mb-3">
            <label className="form-label">Nombre</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={profile.name || ''}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Apellido</label>
            <input
              type="text"
              name="lastname"
              className="form-control"
              value={profile.lastname || ''}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Número de teléfono</label>
            <input
              type="text"
              name="phone_number"
              className="form-control"
              value={profile.phone_number || ''}
              onChange={handleChange}
            />
          </div>

          {message && <div className="alert alert-info">{message}</div>}

          <button type="submit" className="btn btn-primary w-100">
            Guardar cambios
          </button>
          <br /><br></br>
          <button className="btn btn-outline-danger w-100" onClick={handleLogout}>
            Cerrar sesión
        </button>
        </form>
      )}
    </div>
  )
}
