import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        isActive
            ? 'bg-orange-50 text-orange-600'
            : 'text-neutral-700 hover:bg-neutral-100'
    }`

export default function Header() {
    const [isOpen, setIsOpen] = useState(false)
    const [query, setQuery] = useState('')
    const navigate = useNavigate()

    function handleSearch(event) {
        event.preventDefault()
        const value = query.trim()
        if (!value) return
        navigate(`/catalog?search=${encodeURIComponent(value)}`)
        setQuery('')
        setIsOpen(false)
    }

    const searchForm = (
        <form onSubmit={handleSearch} className="relative w-full">
            <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Пошук товарів"
                aria-label="Пошук товарів"
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-4 pr-10 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-orange-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
            <button
                type="submit"
                aria-label="Знайти"
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-neutral-500 hover:text-orange-600"
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                    className="h-4 w-4"
                >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
            </button>
        </form>
    )

    return (
        <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
            <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
                <Link
                    to="/"
                    onClick={() => setIsOpen(false)}
                    className="shrink-0 text-xl font-bold tracking-tight text-orange-500"
                >
                    Vilka
                </Link>

                <div className="hidden flex-1 md:block">{searchForm}</div>

                <nav className="hidden items-center gap-1 md:flex">
                    <NavLink to="/catalog" className={navLinkClass}>
                        Каталог
                    </NavLink>
                    <NavLink to="/login" className={navLinkClass}>
                        Вхід
                    </NavLink>
                    <NavLink
                        to="/register"
                        className={({ isActive }) =>
                            `rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${
                                isActive
                                    ? 'bg-orange-600'
                                    : 'bg-orange-500 hover:bg-orange-600'
                            }`
                        }
                    >
                        Реєстрація
                    </NavLink>
                </nav>

                <button
                    type="button"
                    onClick={() => setIsOpen((value) => !value)}
                    aria-expanded={isOpen}
                    aria-label="Меню"
                    className="ml-auto rounded-lg p-2 text-neutral-700 hover:bg-neutral-100 md:hidden"
                >
                    {isOpen ? (
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                            className="h-6 w-6"
                        >
                            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                        </svg>
                    ) : (
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                            className="h-6 w-6"
                        >
                            <path
                                d="M4 6h16M4 12h16M4 18h16"
                                strokeLinecap="round"
                            />
                        </svg>
                    )}
                </button>
            </div>

            {isOpen && (
                <div className="border-t border-neutral-200 bg-white px-4 py-4 md:hidden">
                    <div className="mb-3">{searchForm}</div>
                    <nav
                        onClick={() => setIsOpen(false)}
                        className="flex flex-col gap-1"
                    >
                        <NavLink to="/catalog" className={navLinkClass}>
                            Каталог
                        </NavLink>
                        <NavLink to="/login" className={navLinkClass}>
                            Вхід
                        </NavLink>
                        <NavLink to="/register" className={navLinkClass}>
                            Реєстрація
                        </NavLink>
                    </nav>
                </div>
            )}
        </header>
    )
}
