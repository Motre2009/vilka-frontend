import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import Logo from '../ui/Logo'
import Button from '../ui/Button'
import { CloseIcon, MenuIcon, SearchIcon, CartIcon } from '../ui/Icons'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'

const catalogLinkClass = ({ isActive }) =>
    `px-2 py-2 text-sm font-medium motion-safe:transition-colors ${
        isActive
            ? 'text-ink underline decoration-accent decoration-2 underline-offset-4'
            : 'text-muted hover:text-ink'
    }`

const mobileLinkClass = ({ isActive }) =>
    `rounded-xl px-3 py-2 text-sm font-medium motion-safe:transition-colors ${
        isActive
            ? 'bg-accent-soft text-ink'
            : 'text-muted hover:bg-sand hover:text-ink'
    }`

export default function Header() {
    const [isOpen, setIsOpen] = useState(false)
    const [query, setQuery] = useState('')
    const { totalCount } = useCart()
    const { user, status, logout } = useAuth()
    const navigate = useNavigate()

    const displayName = user?.fullName || user?.email || ''
    const shortName =
        displayName.length > 18 ? `${displayName.slice(0, 18)}…` : displayName

    useEffect(() => {
        if (!isOpen) return

        function handleKeyDown(event) {
            if (event.key === 'Escape') setIsOpen(false)
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isOpen])

    function handleSearch(event) {
        event.preventDefault()
        const value = query.trim()
        if (!value) return
        navigate(`/catalog?search=${encodeURIComponent(value)}`)
        setQuery('')
        setIsOpen(false)
    }

    function closeMenu() {
        setIsOpen(false)
    }

    async function handleLogout() {
        closeMenu()

        try {
            await logout()
        } finally {
            navigate('/')
        }
    }

    const searchForm = (
        <form onSubmit={handleSearch} className="relative w-full">
            <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Пошук товарів"
                aria-label="Пошук товарів"
                className="w-full rounded-full border border-line bg-white py-2 pl-4 pr-11 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent-soft"
            />
            <button
                type="submit"
                aria-label="Знайти"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full p-2 text-muted motion-safe:transition-colors hover:text-ink"
            >
                <SearchIcon className="h-4 w-4" />
            </button>
        </form>
    )

    return (
        <>
            <div className="bg-ink px-4 py-2 text-center text-xs font-medium text-cream sm:px-6 lg:px-8">
                Демо-магазин · навчальний проєкт
            </div>

            <header className="sticky top-0 z-40 border-b border-line bg-cream/85 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:gap-4 lg:px-8">
                    <Link to="/" onClick={closeMenu} className="shrink-0">
                        <Logo />
                    </Link>

                    <div className="hidden flex-1 md:block">{searchForm}</div>

                    <nav className="hidden items-center gap-1 md:flex">
                        <NavLink to="/catalog" className={catalogLinkClass}>
                            Каталог
                        </NavLink>
                        {status === 'loading' ? (
                            <span
                                aria-hidden="true"
                                className="block h-8 w-40"
                            />
                        ) : status === 'authenticated' ? (
                            <>
                                <span
                                    title={displayName}
                                    className="max-w-[12rem] truncate px-2 text-sm font-medium text-ink"
                                >
                                    {shortName}
                                </span>
                                <Button
                                    to="/orders"
                                    variant="ghost"
                                    size="sm"
                                >
                                    Мої замовлення
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleLogout}
                                >
                                    Вийти
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button to="/login" variant="ghost" size="sm">
                                    Вхід
                                </Button>
                                <Button
                                    to="/register"
                                    variant="primary"
                                    size="sm"
                                >
                                    Реєстрація
                                </Button>
                            </>
                        )}
                    </nav>

                    <div className="ml-auto flex items-center gap-1">
                        <Link
                            to="/cart"
                            aria-label={`Кошик, ${totalCount} товарів`}
                            className="relative rounded-xl p-2 text-ink motion-safe:transition-colors hover:bg-sand"
                        >
                            <CartIcon className="h-6 w-6" />
                            {totalCount > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-ink">
                                    {totalCount > 99 ? '99+' : totalCount}
                                </span>
                            )}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsOpen((value) => !value)}
                            aria-expanded={isOpen}
                            aria-label={
                                isOpen ? 'Закрити меню' : 'Відкрити меню'
                            }
                            className="rounded-xl p-2 text-ink motion-safe:transition-colors hover:bg-sand md:hidden"
                        >
                            {isOpen ? (
                                <CloseIcon className="h-6 w-6" />
                            ) : (
                                <MenuIcon className="h-6 w-6" />
                            )}
                        </button>
                    </div>
                </div>

                {isOpen && (
                    <div className="border-t border-line bg-cream/95 px-4 pb-4 pt-3 backdrop-blur sm:px-6 md:hidden">
                        <div className="mb-3">{searchForm}</div>
                        <nav className="flex flex-col gap-1">
                            <NavLink
                                to="/catalog"
                                className={mobileLinkClass}
                                onClick={closeMenu}
                            >
                                Каталог
                            </NavLink>
                            <NavLink
                                to="/cart"
                                className={mobileLinkClass}
                                onClick={closeMenu}
                            >
                                Кошик
                                {totalCount > 0 ? ` (${totalCount})` : ''}
                            </NavLink>
                            {status === 'loading' ? (
                                <span
                                    aria-hidden="true"
                                    className="block h-9 w-full"
                                />
                            ) : status === 'authenticated' ? (
                                <>
                                    <span
                                        title={displayName}
                                        className="truncate px-3 py-2 text-sm font-medium text-ink"
                                    >
                                        {shortName}
                                    </span>
                                    <Button
                                        to="/orders"
                                        variant="ghost"
                                        size="sm"
                                        className="w-full"
                                        onClick={closeMenu}
                                    >
                                        Мої замовлення
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="w-full"
                                        onClick={handleLogout}
                                    >
                                        Вийти
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button
                                        to="/login"
                                        variant="ghost"
                                        size="sm"
                                        className="w-full"
                                        onClick={closeMenu}
                                    >
                                        Вхід
                                    </Button>
                                    <Button
                                        to="/register"
                                        variant="primary"
                                        size="sm"
                                        className="w-full"
                                        onClick={closeMenu}
                                    >
                                        Реєстрація
                                    </Button>
                                </>
                            )}
                        </nav>
                    </div>
                )}
            </header>
        </>
    )
}
