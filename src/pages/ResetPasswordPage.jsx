import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../api/auth'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { mapAuthError } from '../utils/authErrors'
import {
    validateEmail,
    validatePassword,
    validatePasswordConfirmation,
} from '../utils/validators'

function validate(values) {
    return {
        email: validateEmail(values.email),
        password: validatePassword(values.password),
        confirmPassword: validatePasswordConfirmation(
            values.password,
            values.confirmPassword
        ),
    }
}

export default function ResetPasswordPage() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const userId = searchParams.get('userId')
    const token = searchParams.get('token')

    const [values, setValues] = useState({
        email: '',
        password: '',
        confirmPassword: '',
    })
    const [errors, setErrors] = useState({
        email: '',
        password: '',
        confirmPassword: '',
    })
    const [touched, setTouched] = useState({
        email: false,
        password: false,
        confirmPassword: false,
    })
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState('')

    if (!userId || !token) {
        return (
            <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
                <div className="rounded-3xl border border-line bg-white p-6 text-center shadow-soft sm:p-8">
                    <h1 className="text-2xl font-semibold text-ink">
                        Посилання недійсне або застаріле
                    </h1>
                    <p className="mt-2 text-sm text-muted">
                        Запросіть нове посилання для відновлення пароля.
                    </p>
                    <Button
                        to="/forgot-password"
                        size="lg"
                        className="mt-6 w-full"
                    >
                        Відновити пароль
                    </Button>
                </div>
            </div>
        )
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
        setTouched({ email: true, password: true, confirmPassword: true })

        if (Object.values(nextErrors).some(Boolean)) return

        setSubmitting(true)
        setFormError('')

        try {
            await resetPassword({
                email: values.email.trim(),
                token,
                newPassword: values.password,
            })
            navigate('/login', {
                replace: true,
                state: { notice: 'Пароль змінено. Увійдіть із новим паролем.' },
            })
        } catch (error) {
            const mapped = mapAuthError(error)
            const hasFieldError = Object.values(mapped.fieldErrors).some(
                Boolean
            )
            setErrors({
                email: mapped.fieldErrors.email,
                password: mapped.fieldErrors.password,
                confirmPassword: '',
            })
            setFormError(
                error?.kind === 'validation' && !hasFieldError
                    ? 'Посилання недійсне або застаріле'
                    : mapped.formError
            )
        } finally {
            setSubmitting(false)
        }
    }

    const showError = (field) => (touched[field] ? errors[field] : '')

    return (
        <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
            <div className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
                <h1 className="text-2xl font-semibold text-ink">
                    Новий пароль
                </h1>
                <p className="mt-2 text-sm text-muted">
                    Введіть пошту та новий пароль для свого акаунта.
                </p>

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
                            label="Новий пароль"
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
                            Мінімум 8 символів, одна цифра, велика й мала
                            літери.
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

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={submitting}
                    >
                        {submitting ? 'Відправка...' : 'Змінити пароль'}
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-muted">
                    <Link
                        to="/login"
                        className="font-semibold text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:decoration-2"
                    >
                        Повернутися до входу
                    </Link>
                </p>
            </div>
        </div>
    )
}
