import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'

export default function Layout() {
    const { pathname } = useLocation()

    return (
        <div className="flex min-h-screen flex-col bg-cream">
            <ScrollToTop />
            <Header key={pathname} />
            <main className="flex-1">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
}
