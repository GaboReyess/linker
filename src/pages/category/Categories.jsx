import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabaseClient'
import CategoryCard from '../../components/CategoryCard'

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [userId, setUserId] = useState(null)

  useEffect(() => {
    const fetchUserAndCategories = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      setUserId(user.id)

      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user', user.id)

      if (error) console.error('Error al obtener categorías:', error)
      else setCategories(data)
    }

    fetchUserAndCategories()
  }, [])

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Tus Categorías</h2>
      <div className="row">
        {categories.map((cat) => (
          <CategoryCard key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  )
}
