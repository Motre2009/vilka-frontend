import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import ProductImage from '../components/ui/ProductImage'
import { CartIcon, CloseIcon } from '../components/ui/Icons'
import { useCart } from '../hooks/useCart'
import { formatPrice } from '../utils/formatPrice'

function pluralizeCount(count) {
    const mod10 = count % 10
    const mod100 = count % 100

    if (mod10 === 1 && mod100 !== 11) return `${count} товар`
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
        return `${count} товари`
    }
    return `${count} товарів`
}

export default function CartPage() {
    const { items, totalCount, totalPrice, setQuantity, removeItem, clearCart } =
        useCart()
    const [message, setMessage] = useState('')

    if (items.length === 0) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-line bg-sand px-6 py-16 text-center">
                    <CartIcon className="mx-auto h-10 w-10 text-muted" />
                    <h1 className="mt-4 text-2xl font-semibold text-ink sm:text-3xl">
                        Кошик порожній
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Додайте товари з каталогу, щоб оформити замовлення.
                    </p>
                    <Button to="/catalog" size="lg" className="mt-6">
                        До каталогу
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                Кошик
            </h1>
            <p className="mt-1 text-sm text-muted">{pluralizeCount(totalCount)}</p>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
                <ul className="space-y-4">
                    {items.map((item) => (
                        <li
                            key={item.id}
                            className="flex gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft"
                        >
                            <Link to={`/product/${item.id}`} className="shrink-0">
                                <ProductImage
                                    src={item.image}
                                    alt={item.name}
                                    className="h-20 w-20 rounded-xl sm:h-24 sm:w-24"
                                />
                            </Link>

                            <div className="flex flex-1 flex-col gap-2">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                                            {item.brand}
                                        </span>
                                        <h2 className="mt-0.5 text-sm font-medium text-ink">
                                            <Link
                                                to={`/product/${item.id}`}
                                                className="underline-offset-4 hover:underline"
                                            >
                                                {item.name}
                                            </Link>
                                        </h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeItem(item.id)}
                                        aria-label={`Видалити ${item.name} з кошика`}
                                        className="rounded-lg p-1.5 text-muted motion-safe:transition-colors hover:bg-sand hover:text-ink"
                                    >
                                        <CloseIcon className="h-4 w-4" />
                                    </button>
                                </div>

                                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-1 rounded-xl border border-line">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuantity(
                                                    item.id,
                                                    item.quantity - 1
                                                )
                                            }
                                            disabled={item.quantity <= 1}
                                            aria-label={`Зменшити кількість ${item.name}`}
                                            className="rounded-l-xl px-3 py-1.5 text-lg leading-none text-ink motion-safe:transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            −
                                        </button>
                                        <span className="min-w-8 text-center text-sm font-medium text-ink">
                                            {item.quantity}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuantity(
                                                    item.id,
                                                    item.quantity + 1
                                                )
                                            }
                                            disabled={item.quantity >= 10}
                                            aria-label={`Збільшити кількість ${item.name}`}
                                            className="rounded-r-xl px-3 py-1.5 text-lg leading-none text-ink motion-safe:transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            +
                                        </button>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs text-muted">
                                            {formatPrice(item.price)} / шт.
                                        </p>
                                        <p className="font-display text-base font-semibold text-ink">
                                            {formatPrice(
                                                item.price * item.quantity
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>

                <aside className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:sticky lg:top-28">
                    <h2 className="text-lg font-semibold text-ink">Разом</h2>
                    <dl className="mt-4 flex items-center justify-between text-sm">
                        <dt className="text-muted">
                            {pluralizeCount(totalCount)}
                        </dt>
                        <dd className="font-medium text-ink">
                            {formatPrice(totalPrice)}
                        </dd>
                    </dl>
                    <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                        <span className="text-sm font-medium text-ink">
                            До сплати
                        </span>
                        <span className="font-display text-2xl font-semibold text-ink">
                            {formatPrice(totalPrice)}
                        </span>
                    </div>
                    <Button
                        size="lg"
                        className="mt-5 w-full"
                        onClick={() =>
                            setMessage(
                                "Оформлення замовлення з'явиться після підключення бекенду"
                            )
                        }
                    >
                        Оформити замовлення
                    </Button>
                    {message && (
                        <p role="status" className="mt-3 text-sm text-muted">
                            {message}
                        </p>
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 w-full"
                        onClick={clearCart}
                    >
                        Очистити кошик
                    </Button>
                </aside>
            </div>
        </div>
    )
}
