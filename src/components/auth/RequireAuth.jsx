import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import Spinner from '../ui/Spinner'

export default function RequireAuth({ children }) {
    const { status } = useAuth()
    const location = useLocation()

    if (status === 'loading') {
        return (
            <div className="flex justify-center py-20">
                <Spinner size="lg" />
            </div>
        )
    }

    if (status === 'guest') {
        const currentPath = `${location.pathname}${location.search}${location.hash}`
        return (
            <Navigate
                to={`/login?next=${encodeURIComponent(currentPath)}`}
                replace
            />
        )
    }

    return children
}
