import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { validateEmail, validatePassword } from '../utils/validators'

function validate(values) {
    return {
        email: validateEmail(values.email),
        password: validatePassword(values.password),
    }
}

export default function LoginPage() {
    const navigate = useNavigate()

    const [values, setValues] = useState({ email: '', password: '' })
    const [errors, setErrors] = useState({ email: '', password: '' })
    const [touched, setTouched] = useState({ email: false, password: false })
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')
    const [success, setSuccess] = useState(null)

    useEffect(() => {
        if (!success) return

        const timer = setTimeout(() => navigate('/'), 1500)

        return () => clearTimeout(timer)
    }, [success, navigate])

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
            const result = await login(values.email.trim(), values.password)
            setSuccess(result)
        } catch {
            setFormError('Не вдалося увійти. Спробуйте ще раз.')
        } finally {
            setSubmitting(false)
        }
    }

    const showError = (field) => (touched[field] ? errors[field] : '')

    return (
        <div className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
            <div className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
                <h1 className="text-2xl font-semibold text-ink">Вхід</h1>
                <p className="mt-2 text-sm text-muted">
                    Увійдіть у свій акаунт Vilka.
                </p>

                {success ? (
                    <div className="mt-6 rounded-xl border border-ok/20 bg-ok/10 px-4 py-3 text-sm text-ok">
                        Вітаємо, {success.user.name}! Вхід виконано.
                        Перенаправляємо на головну…
                    </div>
                ) : (
                    <form
                        noValidate
                        onSubmit={handleSubmit}
                        className="mt-6 space-y-4"
                    >
                        {formError && (
                            <p className="rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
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
