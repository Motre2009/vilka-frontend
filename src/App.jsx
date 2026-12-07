import { RouterProvider } from 'react-router-dom'
import AuthProvider from './store/AuthProvider'
import CartProvider from './store/CartProvider'
import { router } from './router'

export default function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <RouterProvider router={router} />
            </CartProvider>
        </AuthProvider>
    )
}
