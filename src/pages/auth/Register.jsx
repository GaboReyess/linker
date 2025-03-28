import { useState } from 'react'
import { supabase } from '../../services/supabaseClient'
import { useNavigate } from 'react-router-dom'

export default function Register() {
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    lastname: '',
    phone_number: '',
  })

  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)
  
    // 1. Crear usuario
    const { error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
    })
  
    if (signUpError) {
      console.error('❌ Error registrando usuario:', signUpError)
      setError(signUpError.message)
      setLoading(false)
      return
    }
  
    // 2. Login inmediato
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    })
  
    if (loginError || !loginData.session?.user) {
      console.error('❌ Error iniciando sesión:', loginError)
      setError('Usuario creado, pero no se pudo iniciar sesión automáticamente.')
      setLoading(false)
      return
    }
  
    const userId = loginData.session.user.id
  
    // 3. Insertar perfil ahora que la sesión está activa
    const { error: profileError } = await supabase.from('profiles').insert({
      id: userId,
      name: form.name,
      lastname: form.lastname,
      phone_number: form.phone_number,
    })
  
    if (profileError) {
      console.error('❌ Error creando perfil:', profileError)
      setError(`Usuario autenticado, pero error al crear perfil: ${profileError.message}`)
      setLoading(false)
      return
    }
  
    setSuccess('¡Registro y perfil completado! Redirigiendo...')
    setTimeout(() => navigate('/'), 1500)
    setLoading(false)
  }
  

  return (
    <div className="container mt-5" style={{ maxWidth: '600px' }}>
      <h2 className="mb-4">Registrarse</h2>
      <form onSubmit={handleRegister}>
        <div className="mb-3">
          <label htmlFor="email"className="form-label">Correo electrónico</label>
          <input
            type="email"
            name="email"
            className="form-control"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label htmlFor="contraseña" className="form-label">Contraseña</label>
          <input
            type="password"
            name="password"
            className="form-control"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>

        <hr className="my-4" />

        <div className="mb-3">
          <label htmlFor="nombre" className="form-label">Nombre</label>
          <input
            type="text"
            name="name"
            className="form-control"
            value={form.name}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="apellido" className="form-label">Apellido</label>
          <input
            type="text"
            name="lastname"
            className="form-control"
            value={form.lastname}
            onChange={handleChange}
          />
        </div>

        <div className="mb-3">
          <label htmlFor="telefono" className="form-label">Teléfono</label>
          <input
            type="text"
            name="phone_number"
            className="form-control"
            value={form.phone_number}
            onChange={handleChange}
          />
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading ? 'Registrando...' : 'Registrarse'}
        </button>
      </form>
    </div>
  )
}
