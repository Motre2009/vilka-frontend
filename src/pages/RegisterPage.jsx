import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { resendConfirmation } from '../api/auth'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Logo from '../components/ui/Logo'
import { CheckIcon } from '../components/ui/Icons'
import { useAuth } from '../hooks/useAuth'
import { mapAuthError } from '../utils/authErrors'
import { validateEmail, validateName, validatePassword, validatePasswordConfirmation } from '../utils/validators'

const BENEFITS = ['Зберігайте історію замовлень', 'Оформлюйте покупки швидше', 'Отримуйте персональні пропозиції']

function validate(values) {
    return {
        name: validateName(values.name),
        email: validateEmail(values.email),
        password: validatePassword(values.password),
        confirmPassword: validatePasswordConfirmation(values.password, values.confirmPassword),
    }
}

export default function RegisterPage() {
    const { register, status } = useAuth()

    const [values, setValues] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    })
    const [errors, setErrors] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    })
    const [touched, setTouched] = useState({
        name: false,
        email: false,
        password: false,
        confirmPassword: false,
    })
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')
    const [success, setSuccess] = useState(null)
    const [resendStatus, setResendStatus] = useState('idle')
    const [cooldown, setCooldown] = useState(0)

    useEffect(() => {
        if (cooldown <= 0) return

        const timer = setTimeout(() => setCooldown((value) => value - 1), 1000)

        return () => clearTimeout(timer)
    }, [cooldown])

    if (status === 'authenticated' && !submitting && !success) {
        return <Navigate to="/" replace />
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
        setErrors(validate(values))
    }

    async function handleSubmit(event) {
        event.preventDefault()

        const nextErrors = validate(values)
        setErrors(nextErrors)
        setTouched({
            name: true,
            email: true,
            password: true,
            confirmPassword: true,
        })

        if (Object.values(nextErrors).some(Boolean)) return

        setSubmitting(true)
        setFormError('')

        try {
            await register({
                fullName: values.name.trim(),
                email: values.email.trim(),
                password: values.password,
            })
            setSuccess({ email: values.email.trim() })
        } catch (error) {
            const mapped = mapAuthError(error)
            setErrors((prev) => ({
                ...prev,
                name: mapped.fieldErrors.fullName,
                email: mapped.fieldErrors.email,
                password: mapped.fieldErrors.password,
                confirmPassword: '',
            }))
            setFormError(mapped.formError)
        } finally {
            setSubmitting(false)
        }
    }

    async function handleResend() {
        if (!success || resendStatus === 'sending' || cooldown > 0) return

        setResendStatus('sending')

        try {
            await resendConfirmation(success.email)
            setResendStatus('sent')
        } catch (error) {
            setResendStatus(error?.kind === 'rate_limit' ? 'rate-limit' : 'error')
        } finally {
            setCooldown(30)
        }
    }

    const showError = (field) => (touched[field] ? errors[field] : '')

    return (
        <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-soft lg:grid lg:grid-cols-2">
                <aside className="hidden bg-ink p-8 text-cream lg:flex lg:flex-col lg:justify-between">
                    <div>
                        <Logo variant="light" />
                        <h2 className="mt-10 font-display text-3xl font-semibold leading-tight text-cream">
                            Створіть акаунт Vilka
                        </h2>
                        <p className="mt-3 text-sm text-cream/70">
                            Реєстрація займає хвилину, а покупки стають зручнішими.
                        </p>
                        <ul className="mt-8 space-y-4">
                            {BENEFITS.map((text) => (
                                <li key={text} className="flex items-start gap-3">
                                    <span className="mt-0.5 rounded-full bg-accent-soft p-1 text-ink">
                                        <CheckIcon className="h-4 w-4" />
                                    </span>
                                    <span className="text-sm text-cream/80">{text}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <p className="mt-10 text-xs text-cream/50">Швидко · Безпечно · Зручно</p>
                </aside>

                <div className="p-6 sm:p-8 lg:p-10">
                    <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Реєстрація</h1>
                    <p className="mt-2 text-sm text-muted">Створіть акаунт Vilka, щоб зберігати замовлення.</p>

                    {success ? (
                        <div className="mt-6 rounded-2xl border border-ok/20 bg-ok/10 p-5 text-sm text-ok">
                            <div className="flex items-start gap-2 font-medium">
                                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                                <p role="status">
                                    Акаунт створено. Ми намагалися надіслати лист для підтвердження на{' '}
                                    <span className="font-semibold">{success.email}</span>. Якщо його немає, натисніть
                                    «Надіслати ще раз». Для входу підтвердження не обов'язкове..
                                </p>
                            </div>
                            <p className="mt-2 text-ok/80">
                                Перевірте вхідні повідомлення й перейдіть за посиланням із листа.
                            </p>

                            <Button
                                variant="outline"
                                size="sm"
                                className="mt-4 w-full"
                                onClick={handleResend}
                                disabled={resendStatus === 'sending' || cooldown > 0}
                            >
                                {resendStatus === 'sending'
                                    ? 'Відправка...'
                                    : cooldown > 0
                                      ? `Надіслати ще раз (${cooldown} с)`
                                      : 'Надіслати ще раз'}
                            </Button>

                            {resendStatus === 'sent' && (
                                <p role="status" className="mt-2 text-ok">
                                    Лист надіслано ще раз.
                                </p>
                            )}
                            {resendStatus === 'rate-limit' && (
                                <p role="alert" className="mt-2 text-danger">
                                    Забагато спроб. Зачекайте хвилину.
                                </p>
                            )}
                            {resendStatus === 'error' && (
                                <p role="alert" className="mt-2 text-danger">
                                    Не вдалося надіслати лист. Спробуйте пізніше.
                                </p>
                            )}
                        </div>
                    ) : (
                        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
                            {formError && (
                                <p className="rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
                                    {formError}
                                </p>
                            )}

                            <Input
                                label="Ім'я"
                                name="name"
                                autoComplete="name"
                                placeholder="Ваше ім'я"
                                value={values.name}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={showError('name')}
                            />

                            <Input
                                label="Email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={values.email}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={showError('email')}
                            />

                            <div>
                                <Input
                                    label="Пароль"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Мінімум 8 символів"
                                    value={values.password}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={showError('password')}
                                />
                                <p className="mt-1.5 text-xs text-muted">
                                    Мінімум 8 символів, одна цифра, велика й мала літери.
                                </p>
                            </div>

                            <Input
                                label="Підтвердження пароля"
                                name="confirmPassword"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Повторіть пароль"
                                value={values.confirmPassword}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                error={showError('confirmPassword')}
                            />

                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? 'Відправка...' : 'Зареєструватися'}
                            </Button>
                        </form>
                    )}
                </div>
            </div>

            <p className="mt-6 text-center text-sm text-muted">
                Вже є акаунт?{' '}
                <Link
                    to="/login"
                    className="font-semibold text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                >
                    Вхід
                </Link>
            </p>
        </div>
    )
}
