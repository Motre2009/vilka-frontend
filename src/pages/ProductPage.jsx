import { useParams } from 'react-router-dom'

export default function ProductPage() {
    const { id } = useParams()
    return <h1 className="text-3xl font-bold text-blue-600 p-4">Товар #{id}</h1>
}
