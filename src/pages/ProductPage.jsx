import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getProductById } from '../api/products'

export default function ProductPage() {
    const { id } = useParams()
    const [product, setProduct] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        getProductById(id)
            .then(setProduct)
            .catch((e) => setError(e.message))
    }, [id])

    if (error) return <p>{error}</p>
    if (!product) return <p>Завантаження...</p>
    return <h1 className="text-2xl font-bold p-4">{product.name}</h1>
}
