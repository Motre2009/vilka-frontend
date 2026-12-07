import { useEffect, useState } from 'react'
import {
    Link,
    Navigate,
    useLocation,
    useNavigate,
    useSearchParams,
} from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Logo from '../components/ui/Logo'
import { CheckIcon } from '../components/ui/Icons'
import { useAuth } from '../hooks/useAuth'
import { mapAuthError } from '../utils/authErrors'
import { validateEmail, validatePassword } from '../utils/validators'

const BENEFITS = [
    'Історія замовлень в одному місці',
    'Швидше оформлення покупок',
    'Персональні пропозиції та знижки',
]

function validate(values) {
    return {
        email: validateEmail(values.email),
        password: validatePassword(values.password),
    }
}

export default function LoginPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const [searchParams] = useSearchParams()
    const { login, status } = useAuth()

    const nextParam = searchParams.get('next')
    const nextPath =
        nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
            ? nextParam
            : '/'
    const notice = location.state?.notice

    const [values, setValues] = useState({ email: '', password: '' })
    const [errors, setErrors] = useState({ email: '', password: '' })
    const [touched, setTouched] = useState({ email: false, password: false })
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')
    const [success, setSuccess] = useState(null)

    useEffect(() => {
        if (!success) return

        const timer = setTimeout(() => navigate(nextPath, { replace: true }), 1500)

        return () => clearTimeout(timer)
    }, [success, navigate, nextPath])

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
        setTouched({ email: true, password: true })

        if (nextErrors.email || nextErrors.password) return

        setSubmitting(true)
        setFormError('')

        try {
            const user = await login(values.email.trim(), values.password)
            setSuccess(user)
        } catch (error) {
            const mapped = mapAuthError(error)
            setErrors((prev) => ({
                ...prev,
                email: mapped.fieldErrors.email,
                password: mapped.fieldErrors.password,
            }))
            setFormError(mapped.formError)
        } finally {
            setSubmitting(false)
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
                            З поверненням до Vilka
                        </h2>
                        <p className="mt-3 text-sm text-cream/70">
                            Увійдіть, щоб керувати замовленнями та зберігати
                            обране.
                        </p>
                        <ul className="mt-8 space-y-4">
                            {BENEFITS.map((text) => (
                                <li
                                    key={text}
                                    className="flex items-start gap-3"
                                >
                                    <span className="mt-0.5 rounded-full bg-accent-soft p-1 text-ink">
                                        <CheckIcon className="h-4 w-4" />
                                    </span>
                                    <span className="text-sm text-cream/80">
                                        {text}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <p className="mt-10 text-xs text-cream/50">
                        Безпечний вхід · Ваші дані захищені
                    </p>
                </aside>

                <div className="p-6 sm:p-8 lg:p-10">
                    <h1 className="text-2xl font-semibold text-ink sm:text-3xl">
                        Вхід
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Увійдіть у свій акаунт Vilka.
                    </p>

                    {notice && !success && (
                        <p
                            role="status"
                            className="mt-4 rounded-xl border border-ok/20 bg-ok/10 px-4 py-3 text-sm font-medium text-ok"
                        >
                            {notice}
                        </p>
                    )}

                    {success ? (
                        <div className="mt-6 flex items-start gap-2 rounded-xl border border-ok/20 bg-ok/10 px-4 py-3 text-sm font-medium text-ok">
                            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>
                                Вітаємо, {success.fullName || success.email}!
                                Вхід виконано. Перенаправляємо…
                            </span>
                        </div>
                    ) : (
                        <form
                            noValidate
                            onSubmit={handleSubmit}
                            className="mt-6 space-y-4"
                        >
                            {formError && (
                                <p className="rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
                                    {formError}
                                </p>
                            )}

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
                                    autoComplete="current-password"
                                    placeholder="Мінімум 8 символів"
                                    value={values.password}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    error={showError('password')}
                                />
                                <p className="mt-1.5 text-xs text-muted">
                                    Мінімум 8 символів, одна цифра, велика й
                                    мала літери.
                                </p>
                                <div className="mt-2 text-right">
                                    <Link
                                        to="/forgot-password"
                                        className="text-sm font-medium text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                                    >
                                        Забули пароль?
                                    </Link>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={submitting}
                            >
                                {submitting ? 'Відправка...' : 'Увійти'}
                            </Button>
                        </form>
                    )}
                </div>
            </div>

            <p className="mt-6 text-center text-sm text-muted">
                Немає акаунта?{' '}
                <Link
                    to="/register"
                    className="font-semibold text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                >
                    Реєстрація
                </Link>
            </p>
        </div>
    )
}
