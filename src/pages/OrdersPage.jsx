import { useEffect, useState } from 'react'
import { getOrders } from '../api/orders'
import OrderItems from '../components/orders/OrderItems'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'
import Button from '../components/ui/Button'
import ErrorState from '../components/ui/ErrorState'
import Skeleton from '../components/ui/Skeleton'
import { CartIcon, ChevronIcon } from '../components/ui/Icons'
import { DELIVERY_LABELS, loadOrderMeta } from '../utils/checkout'
import { formatPrice } from '../utils/formatPrice'
import {
    countOrderItems,
    formatOrderDate,
    formatOrderNumber,
    getOrderTotals,
} from '../utils/orders'

export default function OrdersPage() {
    const [orders, setOrders] = useState([])
    const [status, setStatus] = useState('loading')
    const [error, setError] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        let active = true

        async function loadOrders() {
            setStatus('loading')
            setError(null)

            try {
                const data = await getOrders()
                if (!active) return
                setOrders(data)
                setStatus('ready')
            } catch (loadError) {
                if (!active) return
                setError(loadError)
                setStatus('error')
            }
        }

        loadOrders()

        return () => {
            active = false
        }
    }, [reloadKey])

    return (
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                Мої замовлення
            </h1>
            <p className="mt-1 text-sm text-muted">
                Історія замовлень і статуси оплати.
            </p>

            <div className="mt-6">
                {status === 'loading' && (
                    <div className="space-y-4">
                        {[0, 1, 2].map((item) => (
                            <Skeleton
                                key={item}
                                className="h-28 rounded-2xl"
                            />
                        ))}
                    </div>
                )}

                {status === 'error' && (
                    <ErrorState
                        error={error}
                        onRetry={() => setReloadKey((value) => value + 1)}
                    />
                )}

                {status === 'ready' && orders.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-line bg-sand px-6 py-16 text-center">
                        <CartIcon className="mx-auto h-10 w-10 text-muted" />
                        <h2 className="mt-4 text-xl font-semibold text-ink">
                            У вас ще немає замовлень
                        </h2>
                        <p className="mt-2 text-sm text-muted">
                            Додайте товари з каталогу, щоб оформити перше
                            замовлення.
                        </p>
                        <Button to="/catalog" size="lg" className="mt-6">
                            До каталогу
                        </Button>
                    </div>
                )}

                {status === 'ready' && orders.length > 0 && (
                    <ul className="space-y-4">
                        {orders.map((order) => {
                            const meta = loadOrderMeta(order.id)
                            const totals = getOrderTotals(order, meta)
                            const count = countOrderItems(order)
                            const deliveryText = meta?.delivery
                                ? [
                                      DELIVERY_LABELS[meta.delivery.method] ??
                                          'Доставка',
                                      meta.delivery.city,
                                  ]
                                      .filter(Boolean)
                                      .join(', ')
                                : ''
                            const deliveryCostLabel = meta?.delivery
                                ? totals.deliveryCost === 0
                                    ? 'Безкоштовно'
                                    : formatPrice(totals.deliveryCost)
                                : 'Уточнюється'

                            return (
                                <li key={order.id}>
                                    <details className="group rounded-2xl border border-line bg-white shadow-soft">
                                        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4 [&::-webkit-details-marker]:hidden sm:p-5">
                                            <ChevronIcon className="h-4 w-4 shrink-0 text-muted motion-safe:transition-transform group-open:rotate-90" />

                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-ink">
                                                    Замовлення №{' '}
                                                    {formatOrderNumber(order.id)}
                                                </p>
                                                <p className="mt-1 text-xs text-muted">
                                                    {formatOrderDate(
                                                        order.createdAt,
                                                    )}
                                                    {deliveryText
                                                        ? ` · ${deliveryText}`
                                                        : ''}
                                                </p>
                                            </div>

                                            <OrderStatusBadge
                                                status={order.status}
                                            />

                                            <div className="text-right">
                                                <p className="text-xs text-muted">
                                                    {count} поз.
                                                </p>
                                                <p className="font-display text-base font-semibold text-ink">
                                                    {formatPrice(totals.total)}
                                                </p>
                                            </div>
                                        </summary>

                                        <div className="border-t border-line px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
                                            <OrderItems items={order.items} />

                                            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                                                <div className="flex items-center justify-between gap-3">
                                                    <dt className="text-muted">
                                                        Доставка
                                                    </dt>
                                                    <dd className="font-medium text-ink">
                                                        {deliveryCostLabel}
                                                    </dd>
                                                </div>
                                                <div className="flex items-center justify-between gap-3">
                                                    <dt className="font-medium text-ink">
                                                        Разом
                                                    </dt>
                                                    <dd className="font-display text-xl font-semibold text-ink">
                                                        {formatPrice(
                                                            totals.total,
                                                        )}
                                                    </dd>
                                                </div>
                                            </dl>

                                            <h3 className="sr-only">
                                                Дії із замовленням
                                            </h3>
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                <Button
                                                    to={`/order/success/${order.id}`}
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    Деталі замовлення
                                                </Button>
                                                {order.status ===
                                                    'pending_payment' &&
                                                    meta?.paymentMethod ===
                                                        'card' && (
                                                        <Button
                                                            to={`/order/${order.id}/pay`}
                                                            size="sm"
                                                        >
                                                            Сплатити
                                                        </Button>
                                                    )}
                                            </div>
                                        </div>
                                    </details>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </div>
        </div>
    )
}
