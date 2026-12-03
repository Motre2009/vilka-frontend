import { Link } from 'react-router-dom'

export default function Header() {
    return (
        <header>
            <Link to="/">Vilka</Link>
            <nav>
                <Link to="/catalog">Каталог</Link>
                <Link to="/login">Вхід</Link>
                <Link to="/register">Реєстрація</Link>
            </nav>
        </header>
    )
}
