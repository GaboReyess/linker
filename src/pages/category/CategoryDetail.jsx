import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../../services/supabaseClient'

export default function CategoryDetail() {
  const { id } = useParams()
  const [category, setCategory] = useState(null)
  const [links, setLinks] = useState([])

  useEffect(() => {
    const fetchCategory = async () => {
      const { data, error } = await supabase.from('categories').select('*').eq('id', id).single()
      if (error) console.error('Error al obtener la categoría:', error)
      else setCategory(data)
    }

    const fetchLinks = async () => {
      const { data, error } = await supabase.from('links').select('*').eq('category_id', id)
      if (error) console.error('Error al obtener links:', error)
      else setLinks(data)
    }

    fetchCategory()
    fetchLinks()
  }, [id])

  return (
    <div className="container mt-5">
      {category && (
        <>
          <h2 className="mb-3">{category.name}</h2>
          <p className="text-muted">{category.description}</p>
          <hr />
        </>
      )}

      <div className="list-group">
        {links.map((link) => (
          <div key={link.id} className="list-group-item list-group-item-action d-flex justify-content-between align-items-center">
            <div>
              <h5 className="mb-1">{link.name}</h5>
              <p className="mb-1 text-muted">{link.description}</p>
            </div>
            <a
              href={link.link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-primary btn-sm"
            >
              Ir al enlace
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
