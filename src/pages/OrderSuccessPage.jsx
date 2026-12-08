import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getOrder } from '../api/orders'
import OrderItems from '../components/orders/OrderItems'
import OrderNotFound from '../components/orders/OrderNotFound'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'
import Button from '../components/ui/Button'
import ErrorState from '../components/ui/ErrorState'
import Spinner from '../components/ui/Spinner'
import { CheckIcon, CloseIcon, WalletIcon } from '../components/ui/Icons'
import { DELIVERY_LABELS, loadOrderMeta } from '../utils/checkout'
import { formatPrice } from '../utils/formatPrice'
import {
    formatOrderDate,
    formatOrderNumber,
    getOrderTotals,
    isOrderNotFound,
} from '../utils/orders'

const TITLES = {
    pending_payment: 'Замовлення створено',
    paid: 'Дякуємо за замовлення!',
    cancelled: 'Замовлення скасовано',
}

const DESCRIPTIONS = {
    pending_payment: 'Очікуємо оплату. Ви можете сплатити замовлення зараз.',
    paid: 'Оплату отримано. Ми вже готуємо ваше замовлення до відправлення.',
    cancelled: 'Це замовлення скасовано. Ви можете повернутися до каталогу.',
}

function OrderStatusIcon({ status }) {
    if (status === 'cancelled') return <CloseIcon className="h-6 w-6" />
    if (status === 'pending_payment') return <WalletIcon className="h-6 w-6" />
    return <CheckIcon className="h-6 w-6" />
}

export default function OrderSuccessPage() {
    const { id } = useParams()
    const meta = loadOrderMeta(id)

    const [order, setOrder] = useState(null)
    const [status, setStatus] = useState('loading')
    const [loadError, setLoadError] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        let active = true

        async function loadOrder() {
            setStatus('loading')
            setLoadError(null)

            try {
                const data = await getOrder(id)
                if (!active) return
                setOrder(data)
                setStatus('ready')
            } catch (error) {
                if (!active) return
                setLoadError(error)
                setStatus('error')
            }
        }

        loadOrder()

        return () => {
            active = false
        }
    }, [id, reloadKey])

    if (status === 'loading') {
        return (
            <div className="flex justify-center py-20">
                <Spinner size="lg" />
            </div>
        )
    }

    if (status === 'error') {
        if (isOrderNotFound(loadError)) {
            return (
                <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                    <OrderNotFound />
                </div>
            )
        }

        return (
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                <ErrorState
                    error={loadError}
                    onRetry={() => setReloadKey((value) => value + 1)}
                />
            </div>
        )
    }

    if (!order) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                <OrderNotFound />
            </div>
        )
    }

    const totals = getOrderTotals(order, meta)
    const canPay =
        order.status === 'pending_payment' && meta?.paymentMethod === 'card'
    const isCashPending =
        order.status === 'pending_payment' && meta?.paymentMethod === 'cash'
    const description = isCashPending
        ? 'Замовлення створено. Оплата при отриманні.'
        : DESCRIPTIONS[order.status] ?? 'Перегляньте деталі замовлення нижче.'
    const statusIconClass =
        order.status === 'cancelled'
            ? 'bg-danger/10 text-danger'
            : order.status === 'pending_payment'
              ? 'bg-sun/30 text-ink'
              : 'bg-ok/10 text-ok'

    const deliveryParts = meta?.delivery
        ? [
              DELIVERY_LABELS[meta.delivery.method] ?? 'Доставка',
              meta.delivery.city,
              meta.delivery.department || meta.delivery.address,
          ].filter(Boolean)
        : []
    const deliveryText = deliveryParts.length
        ? deliveryParts.join(', ')
        : 'Дані доставки відсутні'

    const contactText = [meta?.contacts?.fullName, meta?.contacts?.phone]
        .filter(Boolean)
        .join(' · ')
    const paymentText =
        meta?.paymentMethod === 'cash'
            ? 'Оплата при отриманні'
            : 'Карткою онлайн (демо)'

    return (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
                <div className="flex items-start gap-4">
                    <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${statusIconClass}`}
                    >
                        <OrderStatusIcon status={order.status} />
                    </span>
                    <div>
                        <p className="text-sm font-medium text-ok">
                            Замовлення № {formatOrderNumber(order.id)}
                        </p>
                        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                            {TITLES[order.status] ?? 'Замовлення'}
                        </h1>
                        <p className="mt-2 text-sm text-muted">
                            {description}
                        </p>
                    </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-line bg-cream/60 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                            Статус
                        </p>
                        <div className="mt-2">
                            <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="mt-3 text-xs text-muted">
                            Створено: {formatOrderDate(order.createdAt)}
                        </p>
                        {order.paidAt && (
                            <p className="mt-1 text-xs text-muted">
                                Оплачено: {formatOrderDate(order.paidAt)}
                            </p>
                        )}
                    </div>

                    <div className="rounded-2xl border border-line bg-cream/60 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                            Доставка
                        </p>
                        <p className="mt-2 text-sm font-medium text-ink">
                            {deliveryText}
                        </p>
                        {contactText && (
                            <p className="mt-1 text-xs text-muted">
                                {contactText}
                            </p>
                        )}
                        <p className="mt-2 text-xs text-muted">
                            Оплата: {paymentText}
                        </p>
                    </div>
                </div>

                <div className="mt-6 rounded-2xl border border-line p-4">
                    <h2 className="text-lg font-semibold text-ink">Товари</h2>
                    <OrderItems items={order.items} className="mt-3" />

                    <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Товари</dt>
                            <dd className="font-medium text-ink">
                                {formatPrice(totals.goodsTotal)}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Доставка</dt>
                            <dd className="font-medium text-ink">
                                {meta?.delivery
                                    ? totals.deliveryCost === 0
                                        ? 'Безкоштовно'
                                        : formatPrice(totals.deliveryCost)
                                    : 'Уточнюється'}
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                        <span className="text-sm font-medium text-ink">
                            Разом
                        </span>
                        <span className="font-display text-2xl font-semibold text-ink">
                            {formatPrice(totals.total)}
                        </span>
                    </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                    {canPay && (
                        <Button to={`/order/${id}/pay`}>Сплатити</Button>
                    )}
                    <Button
                        to="/orders"
                        variant={canPay ? 'outline' : 'primary'}
                    >
                        Мої замовлення
                    </Button>
                    <Button to="/catalog" variant="ghost">
                        До каталогу
                    </Button>
                </div>

                <p className="mt-6 text-center text-xs text-muted">
                    Навчальний проєкт: оплата працює в демо-режимі.
                </p>
            </div>
        </div>
    )
}
