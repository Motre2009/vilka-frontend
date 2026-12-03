import { Link } from 'react-router-dom'

export default function Footer() {
    return (
        <footer className="mt-16 border-t border-neutral-200 bg-neutral-50">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
                <div className="lg:col-span-2">
                    <Link
                        to="/"
                        className="text-xl font-bold tracking-tight text-orange-500"
                    >
                        Vilka
                    </Link>
                    <p className="mt-3 max-w-sm text-sm text-neutral-600">
                        Інтернет-магазин електроніки: смартфони, ноутбуки,
                        навушники та телевізори з доставкою по Україні.
                    </p>
                </div>

                <div>
                    <h2 className="text-sm font-semibold text-neutral-900">
                        Каталог
                    </h2>
                    <ul className="mt-3 space-y-2 text-sm text-neutral-600">
                        <li>
                            <Link
                                to="/catalog"
                                className="transition-colors hover:text-orange-600"
                            >
                                Усі товари
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/catalog/smartphones"
                                className="transition-colors hover:text-orange-600"
                            >
                                Смартфони
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/catalog/laptops"
                                className="transition-colors hover:text-orange-600"
                            >
                                Ноутбуки
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/catalog/headphones"
                                className="transition-colors hover:text-orange-600"
                            >
                                Навушники
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/catalog/tvs"
                                className="transition-colors hover:text-orange-600"
                            >
                                Телевізори
                            </Link>
                        </li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-sm font-semibold text-neutral-900">
                        Акаунт
                    </h2>
                    <ul className="mt-3 space-y-2 text-sm text-neutral-600">
                        <li>
                            <Link
                                to="/login"
                                className="transition-colors hover:text-orange-600"
                            >
                                Вхід
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/register"
                                className="transition-colors hover:text-orange-600"
                            >
                                Реєстрація
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-neutral-200">
                <div className="mx-auto max-w-7xl px-4 py-4 text-center text-sm text-neutral-500">
                    © {new Date().getFullYear()} Vilka. Усі права захищено.
                </div>
            </div>
        </footer>
    )
}
