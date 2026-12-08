import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { checkout } from '../api/orders'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import ProductImage from '../components/ui/ProductImage'
import Spinner from '../components/ui/Spinner'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import {
    DELIVERY_LABELS,
    DELIVERY_METHODS,
    FREE_DELIVERY_FROM,
    PAYMENT_METHODS,
    getDeliveryCost,
    mapCheckoutError,
    normalizePhone,
    saveOrderMeta,
    validatePhone,
} from '../utils/checkout'
import { formatPrice } from '../utils/formatPrice'
import { validateName } from '../utils/validators'

const FIELD_IDS = {
    fullName: 'checkout-fullName',
    phone: 'checkout-phone',
    city: 'checkout-city',
    department: 'checkout-department',
    address: 'checkout-address',
}

const DELIVERY_OPTIONS = [
    {
        value: DELIVERY_METHODS.NOVA_POSHTA,
        label: DELIVERY_LABELS[DELIVERY_METHODS.NOVA_POSHTA],
        description: 'Доставка у відділення',
    },
    {
        value: DELIVERY_METHODS.COURIER,
        label: DELIVERY_LABELS[DELIVERY_METHODS.COURIER],
        description: 'Доставка за адресою',
    },
]

const PAYMENT_OPTIONS = [
    {
        value: PAYMENT_METHODS.CARD,
        label: 'Карткою онлайн (демо)',
        description: 'Демо-оплата на наступному кроці',
    },
    {
        value: PAYMENT_METHODS.CASH,
        label: 'Оплата при отриманні',
        description: 'Сплатіть після перевірки',
    },
]

function validate(values) {
    return {
        fullName: validateName(values.fullName),
        phone: validatePhone(values.phone),
        city: values.city.trim() ? '' : 'Введіть місто',
        department:
            values.deliveryMethod === DELIVERY_METHODS.NOVA_POSHTA &&
            !values.department.trim()
                ? 'Введіть відділення'
                : '',
        address:
            values.deliveryMethod === DELIVERY_METHODS.COURIER &&
            !values.address.trim()
                ? 'Введіть адресу'
                : '',
    }
}

function focusFirstError(nextErrors) {
    const field = [
        'fullName',
        'phone',
        'city',
        'department',
        'address',
    ].find((name) => nextErrors[name])

    if (field) document.getElementById(FIELD_IDS[field])?.focus()
}

export default function CheckoutPage() {
    const { user } = useAuth()
    const { items, totalPrice, ready, refreshCart } = useCart()
    const navigate = useNavigate()

    const [values, setValues] = useState({
        fullName: user?.fullName ?? '',
        phone: '',
        email: user?.email ?? '',
        deliveryMethod: DELIVERY_METHODS.NOVA_POSHTA,
        city: '',
        department: '',
        address: '',
        paymentMethod: PAYMENT_METHODS.CARD,
    })
    const [errors, setErrors] = useState({})
    const [touched, setTouched] = useState({})
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')

    const goodsTotal = totalPrice
    const deliveryCost = getDeliveryCost(goodsTotal)
    const orderTotal = goodsTotal + deliveryCost

    const showError = (field) => (touched[field] ? errors[field] : '')

    if (!ready) {
        return (
            <div className="flex justify-center py-20">
                <Spinner size="lg" />
            </div>
        )
    }

    if (items.length === 0) {
        return <Navigate to="/cart" replace />
    }

    function handleChange(event) {
        const { name, value } = event.target
        const nextValues = { ...values, [name]: value }
        setValues(nextValues)

        if (touched[name]) setErrors(validate(nextValues))
    }

    function handleBlur(event) {
        const { name } = event.target
        setTouched((prev) => ({ ...prev, [name]: true }))

        if (name === 'phone') {
            const nextValues = {
                ...values,
                phone: normalizePhone(values.phone) || values.phone,
            }
            setValues(nextValues)
            setErrors(validate(nextValues))
            return
        }

        setErrors(validate(values))
    }

    async function handleSubmit(event) {
        event.preventDefault()

        const nextErrors = validate(values)
        setErrors(nextErrors)
        setTouched({
            fullName: true,
            phone: true,
            city: true,
            department: true,
            address: true,
        })

        if (Object.values(nextErrors).some(Boolean)) {
            focusFirstError(nextErrors)
            return
        }

        setSubmitting(true)
        setFormError('')

        try {
            const { order } = await checkout()

            saveOrderMeta(order.id, {
                contacts: {
                    fullName: values.fullName.trim(),
                    phone: normalizePhone(values.phone),
                    email: user?.email ?? '',
                },
                delivery: {
                    method: values.deliveryMethod,
                    city: values.city.trim(),
                    department:
                        values.deliveryMethod === DELIVERY_METHODS.NOVA_POSHTA
                            ? values.department.trim()
                            : '',
                    address:
                        values.deliveryMethod === DELIVERY_METHODS.COURIER
                            ? values.address.trim()
                            : '',
                },
                paymentMethod: values.paymentMethod,
            })

            const target =
                values.paymentMethod === PAYMENT_METHODS.CARD
                    ? `/order/${order.id}/pay`
                    : `/order/success/${order.id}`

            navigate(target, { replace: true })
            refreshCart()
        } catch (error) {
            setFormError(mapCheckoutError(error))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                Оформлення замовлення
            </h1>

            {formError && (
                <p
                    role="alert"
                    className="mt-4 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
                >
                    {formError}
                </p>
            )}

            <form
                noValidate
                onSubmit={handleSubmit}
                className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start"
            >
                <div className="space-y-6">
                    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
                        <h2 className="text-lg font-semibold text-ink">Контакти</h2>
                        <p className="mt-1 text-sm text-muted">
                            Дані потрібні лише для зв’язку щодо замовлення.
                        </p>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Input
                                id={FIELD_IDS.fullName}
                                label="Ім’я"
                                name="fullName"
                                autoComplete="name"
                                placeholder="Ваше ім’я"
                                value={values.fullName}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={showError('fullName')}
                            />
                            <Input
                                id={FIELD_IDS.phone}
                                label="Телефон"
                                name="phone"
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                placeholder="+380XXXXXXXXX"
                                value={values.phone}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={showError('phone')}
                            />
                            <Input
                                label="Email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                value={values.email}
                                readOnly
                                className="sm:col-span-2"
                            />
                        </div>
                    </section>

                    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
                        <h2 className="text-lg font-semibold text-ink">Доставка</h2>

                        <fieldset className="mt-4">
                            <legend className="sr-only">Спосіб доставки</legend>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {DELIVERY_OPTIONS.map((option) => (
                                    <label
                                        key={option.value}
                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 motion-safe:transition-colors ${
                                            values.deliveryMethod === option.value
                                                ? 'border-ink bg-sand'
                                                : 'border-line bg-white hover:bg-sand/60'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="deliveryMethod"
                                            value={option.value}
                                            checked={values.deliveryMethod === option.value}
                                            onChange={handleChange}
                                            className="mt-0.5 h-4 w-4 accent-accent"
                                        />
                                        <span>
                                            <span className="block text-sm font-medium text-ink">
                                                {option.label}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-muted">
                                                {option.description}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Input
                                id={FIELD_IDS.city}
                                label="Місто"
                                name="city"
                                autoComplete="address-level2"
                                placeholder="Київ"
                                value={values.city}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={showError('city')}
                            />

                            {values.deliveryMethod === DELIVERY_METHODS.NOVA_POSHTA ? (
                                <Input
                                    id={FIELD_IDS.department}
                                    label="Відділення"
                                    name="department"
                                    placeholder="№ відділення або поштомату"
                                    value={values.department}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={showError('department')}
                                />
                            ) : (
                                <Input
                                    id={FIELD_IDS.address}
                                    label="Адреса"
                                    name="address"
                                    autoComplete="street-address"
                                    placeholder="Вулиця, будинок, квартира"
                                    value={values.address}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={showError('address')}
                                />
                            )}
                        </div>
                        <p className="mt-3 text-xs text-muted">
                            Безкоштовна доставка від {formatPrice(FREE_DELIVERY_FROM)}.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
                        <h2 className="text-lg font-semibold text-ink">Оплата</h2>

                        <fieldset className="mt-4">
                            <legend className="sr-only">Спосіб оплати</legend>
                            <div className="space-y-3">
                                {PAYMENT_OPTIONS.map((option) => (
                                    <label
                                        key={option.value}
                                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 motion-safe:transition-colors ${
                                            values.paymentMethod === option.value
                                                ? 'border-ink bg-sand'
                                                : 'border-line bg-white hover:bg-sand/60'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value={option.value}
                                            checked={values.paymentMethod === option.value}
                                            onChange={handleChange}
                                            className="mt-0.5 h-4 w-4 accent-accent"
                                        />
                                        <span>
                                            <span className="block text-sm font-medium text-ink">
                                                {option.label}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-muted">
                                                {option.description}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    </section>
                </div>

                <aside className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:sticky lg:top-28">
                    <h2 className="text-lg font-semibold text-ink">Ваше замовлення</h2>

                    <ul className="mt-4 divide-y divide-line">
                        {items.map((item) => (
                            <li
                                key={item.id}
                                className="flex gap-3 py-3 first:pt-0 last:pb-0"
                            >
                                <ProductImage
                                    src={item.image}
                                    alt={item.name}
                                    className="h-16 w-16 shrink-0 rounded-xl"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="line-clamp-2 text-sm font-medium text-ink">
                                        {item.name}
                                    </p>
                                    <p className="mt-1 text-xs text-muted">
                                        {item.quantity} × {formatPrice(item.price)}
                                    </p>
                                </div>
                                <p className="shrink-0 text-sm font-semibold text-ink">
                                    {formatPrice(item.price * item.quantity)}
                                </p>
                            </li>
                        ))}
                    </ul>

                    <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Товари</dt>
                            <dd className="font-medium text-ink">{formatPrice(goodsTotal)}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-muted">Доставка</dt>
                            <dd className="font-medium text-ink">
                                {deliveryCost === 0 ? 'Безкоштовно' : formatPrice(deliveryCost)}
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                        <span className="text-sm font-medium text-ink">До сплати</span>
                        <span className="font-display text-2xl font-semibold text-ink">
                            {formatPrice(orderTotal)}
                        </span>
                    </div>

                    <Button
                        type="submit"
                        size="lg"
                        className="mt-5 w-full"
                        disabled={submitting}
                    >
                        {submitting ? 'Оформлюємо...' : 'Підтвердити замовлення'}
                    </Button>
                </aside>
            </form>

            <p className="mt-6 text-center text-xs text-muted">
                Навчальний проєкт: оплата працює в демо-режимі.
            </p>
        </div>
    )
}
