import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../../api/products'
import { pickRootCategories } from '../../utils/categories'
import Logo from '../ui/Logo'

const footerLinkClass =
    'text-cream/70 motion-safe:transition-colors hover:text-cream'

const githubLinkClass =
    'text-cream/70 underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:text-cream'

export default function Footer() {
    const [categories, setCategories] = useState([])

    useEffect(() => {
        let active = true

        getCategories()
            .then((list) => {
                if (active) setCategories(pickRootCategories(list))
            })
            .catch(() => {
                if (active) setCategories([])
            })

        return () => {
            active = false
        }
    }, [])

    return (
        <footer className="mt-16 border-t border-line bg-ink text-cream">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                <div className="lg:col-span-2">
                    <Link to="/" className="inline-flex">
                        <Logo variant="light" />
                    </Link>
                    <p className="mt-3 max-w-sm text-sm text-cream/70">
                        Демо-магазин електроніки, створений у навчальних цілях.
                        Дані й ціни вигадані.
                    </p>
                </div>

                <div>
                    <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-cream/60">
                        Каталог
                    </h2>
                    <ul className="mt-3 space-y-2 text-sm">
                        {categories.map((category) => (
                            <li key={category.id}>
                                <Link
                                    to={`/catalog/${category.slug}`}
                                    className={footerLinkClass}
                                >
                                    {category.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-cream/60">
                        Акаунт
                    </h2>
                    <ul className="mt-3 space-y-2 text-sm">
                        <li>
                            <Link to="/login" className={footerLinkClass}>
                                Вхід
                            </Link>
                        </li>
                        <li>
                            <Link to="/register" className={footerLinkClass}>
                                Реєстрація
                            </Link>
                        </li>
                        <li>
                            <Link to="/about" className={footerLinkClass}>
                                Про проєкт
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-cream/10">
                <div className="mx-auto max-w-7xl px-4 py-4 text-center text-sm text-cream/60 sm:px-6 lg:px-8">
                    © {new Date().getFullYear()} Vilka · Навчальний проєкт ·
                    Фронтенд: Motre2009{' · '}
                    <a
                        href="https://github.com/Motre2009/vilka-frontend"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="GitHub фронтенду"
                        className={githubLinkClass}
                    >
                        GitHub
                    </a>
                    {' · '}
                    Бекенд: UTUBMIR{' · '}
                    <a
                        href="https://github.com/UTUBMIR/vilka-backend"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="GitHub бекенду"
                        className={githubLinkClass}
                    >
                        GitHub
                    </a>
                </div>
            </div>
        </footer>
    )
}
