import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { confirmPayment, getOrder } from '../api/orders'
import OrderItems from '../components/orders/OrderItems'
import OrderNotFound from '../components/orders/OrderNotFound'
import OrderStatusBadge from '../components/orders/OrderStatusBadge'
import Button from '../components/ui/Button'
import ErrorState from '../components/ui/ErrorState'
import Input from '../components/ui/Input'
import Spinner from '../components/ui/Spinner'
import {
    DELIVERY_LABELS,
    getDeliveryCost,
    loadOrderMeta,
} from '../utils/checkout'
import { formatPrice } from '../utils/formatPrice'
import {
    formatCardNumber,
    formatExpiry,
    validateCardNumber,
    validateCvv,
    validateExpiry,
} from '../utils/cardValidation'
import {
    formatOrderDate,
    formatOrderNumber,
    isOrderNotFound,
} from '../utils/orders'

const DEMO_DELAY_MS = 1200

const DEMO_TEXT =
    'Демо-оплата: реальні кошти не списуються. Не вводьте дані справжньої картки. Для перевірки: 4242 4242 4242 4242, будь-який майбутній термін, будь-які 3 цифри.'

const FIELD_IDS = {
    number: 'payment-card-number',
    expiry: 'payment-expiry',
    cvv: 'payment-cvv',
}

function validate(values) {
    return {
        number: validateCardNumber(values.number),
        expiry: validateExpiry(values.expiry),
        cvv: validateCvv(values.cvv),
    }
}

function focusFirstError(nextErrors) {
    const field = ['number', 'expiry', 'cvv'].find((name) => nextErrors[name])
    if (field) document.getElementById(FIELD_IDS[field])?.focus()
}

function getPaymentError(error) {
    if (error?.kind === 'unauthorized') {
        return 'Сесія завершилася. Увійдіть знову, щоб продовжити оплату.'
    }
    if (error?.kind === 'not_found') {
        return 'Замовлення не знайдено.'
    }
    if (error?.kind === 'validation') {
        return 'Не вдалося підтвердити оплату. Перевірте дані й спробуйте ще раз.'
    }
    if (error?.kind === 'rate_limit') {
        return 'Забагато спроб. Зачекайте хвилину.'
    }
    return error?.message || 'Не вдалося підтвердити оплату. Спробуйте ще раз.'
}

export default function PaymentPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const meta = loadOrderMeta(id)

    const [order, setOrder] = useState(null)
    const [status, setStatus] = useState('loading')
    const [loadError, setLoadError] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)
    const [values, setValues] = useState({ number: '', expiry: '', cvv: '' })
    const [errors, setErrors] = useState({})
    const [touched, setTouched] = useState({})
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')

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
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                    <OrderNotFound />
                </div>
            )
        }

        return (
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                <ErrorState
                    error={loadError}
                    onRetry={() => setReloadKey((value) => value + 1)}
                />
            </div>
        )
    }

    if (order?.status !== 'pending_payment') {
        return <Navigate to={`/order/success/${id}`} replace />
    }

    const goodsTotal = Number(order.total) || 0
    const deliveryCost = meta?.delivery ? getDeliveryCost(goodsTotal) : 0
    const total = goodsTotal + deliveryCost
    const showError = (field) => (touched[field] ? errors[field] : '')

    function handleChange(event) {
        const { name, value } = event.target
        let nextValue = value

        if (name === 'number') nextValue = formatCardNumber(value)
        if (name === 'expiry') nextValue = formatExpiry(value)
        if (name === 'cvv') nextValue = value.replace(/\D/g, '').slice(0, 3)

        const nextValues = { ...values, [name]: nextValue }
        setValues(nextValues)

        if (touched[name]) setErrors(validate(nextValues))
    }

    function handleBlur(event) {
        const { name } = event.target
        setTouched((prev) => ({ ...prev, [name]: true }))
        setErrors(validate(values))
    }

    async function handleSubmit(event) {
        event.preventDefault()

        const nextErrors = validate(values)
        setErrors(nextErrors)
        setTouched({ number: true, expiry: true, cvv: true })

        if (Object.values(nextErrors).some(Boolean)) {
            focusFirstError(nextErrors)
            return
        }

        setSubmitting(true)
        setFormError('')

        try {
            await new Promise((resolve) => setTimeout(resolve, DEMO_DELAY_MS))
            await confirmPayment(id)
            navigate(`/order/success/${id}`, { replace: true })
        } catch (error) {
            setFormError(getPaymentError(error))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                Оплата замовлення
            </h1>
            <p className="mt-1 text-sm text-muted">
                Замовлення № {formatOrderNumber(order.id)}
            </p>

            <div className="mt-4 rounded-2xl border border-accent/50 bg-accent-soft/60 p-4 text-sm text-ink">
                <p className="font-semibold">Демо-оплата</p>
                <p className="mt-1">{DEMO_TEXT}</p>
            </div>

            <form
                noValidate
                onSubmit={handleSubmit}
                className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start"
            >
                <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
                    <h2 className="text-lg font-semibold text-ink">Дані картки</h2>

                    <div className="mt-4 space-y-4">
                        <Input
                            id={FIELD_IDS.number}
                            label="Номер картки"
                            name="number"
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder="0000 0000 0000 0000"
                            maxLength={19}
                            value={values.number}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={showError('number')}
                        />

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                                id={FIELD_IDS.expiry}
                                label="Термін дії"
                                name="expiry"
                                inputMode="numeric"
                                autoComplete="off"
                                placeholder="MM/YY"
                                maxLength={5}
                                value={values.expiry}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={showError('expiry')}
                            />
                            <Input
                                id={FIELD_IDS.cvv}
                                label="CVV"
                                name="cvv"
                                type="password"
                                inputMode="numeric"
                                autoComplete="off"
                                placeholder="•••"
                                maxLength={3}
                                showPasswordToggle={false}
                                value={values.cvv}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={showError('cvv')}
                            />
                        </div>
                    </div>

                    {formError && (
                        <p
                            role="alert"
                            className="mt-4 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
                        >
                            {formError}
                        </p>
                    )}

                    <Button
                        type="submit"
                        size="lg"
                        className="mt-5 w-full"
                        disabled={submitting}
                    >
                        {submitting
                            ? 'Обробляємо оплату...'
                            : `Сплатити ${formatPrice(total)}`}
                    </Button>

                    <p className="mt-3 text-center text-xs text-muted">
                        Навчальний проєкт: оплата працює в демо-режимі.
                    </p>
                </section>

                <aside className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:sticky lg:top-28">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                Замовлення
                            </p>
                            <p className="mt-1 font-semibold text-ink">
                                № {formatOrderNumber(order.id)}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                {formatOrderDate(order.createdAt)}
                            </p>
                        </div>
                        <OrderStatusBadge status={order.status} />
                    </div>

                    <OrderItems
                        items={order.items}
                        className="mt-4 border-t border-line pt-4"
                    />

                    <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Товари</dt>
                            <dd className="font-medium text-ink">
                                {formatPrice(goodsTotal)}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Доставка</dt>
                            <dd className="font-medium text-ink">
                                {meta?.delivery
                                    ? deliveryCost === 0
                                        ? 'Безкоштовно'
                                        : formatPrice(deliveryCost)
                                    : 'Уточнюється'}
                            </dd>
                        </div>
                    </dl>

                    {meta?.delivery && (
                        <p className="mt-3 text-xs text-muted">
                            {DELIVERY_LABELS[meta.delivery.method] ??
                                'Доставка за адресою'}
                            {meta.delivery.city
                                ? `, ${meta.delivery.city}`
                                : ''}
                        </p>
                    )}

                    <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                        <span className="text-sm font-medium text-ink">
                            До сплати
                        </span>
                        <span className="font-display text-2xl font-semibold text-ink">
                            {formatPrice(total)}
                        </span>
                    </div>
                </aside>
            </form>
        </div>
    )
}
