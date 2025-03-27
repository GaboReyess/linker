import { useEffect, useState } from 'react'
import { supabase } from '../../services/supabaseClient'
import CategoryCard from '../../components/CategoryCard'

export default function Categories() {
  const [categories, setCategories] = useState([])

  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error } = await supabase.from('categories').select('*')
      if (error) console.error('Error al obtener categorías:', error)
      else setCategories(data)
    }

    fetchCategories()
  }, [])

  return (
    <div className="container mt-5">
      <h2 className="mb-4">Categorías</h2>
      <div className="row">
        {categories.map((cat) => (
          <CategoryCard key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  )
}
