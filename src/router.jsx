import { createBrowserRouter } from 'react-router-dom'
import RequireAuth from './components/auth/RequireAuth'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import CatalogPage from './pages/CatalogPage'
import ProductPage from './pages/ProductPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ConfirmEmailPage from './pages/ConfirmEmailPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import NotFoundPage from './pages/NotFoundPage'
import AboutPage from './pages/AboutPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import PaymentPage from './pages/PaymentPage'
import OrderSuccessPage from './pages/OrderSuccessPage'
import OrdersPage from './pages/OrdersPage'

export const router = createBrowserRouter([
    {
        path: '/',
        element: <Layout />,
        children: [
            { index: true, element: <HomePage /> },
            { path: 'catalog', element: <CatalogPage /> },
            { path: 'catalog/:categorySlug', element: <CatalogPage /> },
            { path: 'product/:slug', element: <ProductPage /> },
            { path: 'cart', element: <CartPage /> },
            {
                path: 'checkout',
                element: (
                    <RequireAuth>
                        <CheckoutPage />
                    </RequireAuth>
                ),
            },
            {
                path: 'order/success/:id',
                element: (
                    <RequireAuth>
                        <OrderSuccessPage />
                    </RequireAuth>
                ),
            },
            {
                path: 'order/:id/pay',
                element: (
                    <RequireAuth>
                        <PaymentPage />
                    </RequireAuth>
                ),
            },
            {
                path: 'orders',
                element: (
                    <RequireAuth>
                        <OrdersPage />
                    </RequireAuth>
                ),
            },
            { path: 'login', element: <LoginPage /> },
            { path: 'register', element: <RegisterPage /> },
            { path: 'confirm-email', element: <ConfirmEmailPage /> },
            { path: 'forgot-password', element: <ForgotPasswordPage /> },
            { path: 'reset-password', element: <ResetPasswordPage /> },
            { path: 'about', element: <AboutPage /> },
            { path: '*', element: <NotFoundPage /> },
        ],
    },
])
