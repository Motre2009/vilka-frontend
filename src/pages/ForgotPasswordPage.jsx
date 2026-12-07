import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../api/auth'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { CheckIcon } from '../components/ui/Icons'
import { validateEmail } from '../utils/validators'

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [emailError, setEmailError] = useState('')
    const [formError, setFormError] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [sent, setSent] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        const nextError = validateEmail(email)
        setEmailError(nextError)
        if (nextError) return

        setSubmitting(true)
        setFormError('')

        try {
            await forgotPassword(email.trim())
            setSent(true)
        } catch (error) {
            if (error?.kind === 'rate_limit' || error?.kind === 'network') {
                setFormError(error.message)
            } else {
                setFormError('Не вдалося надіслати лист. Спробуйте пізніше.')
            }
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
            <div className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
                <h1 className="text-2xl font-semibold text-ink">
                    Відновлення пароля
                </h1>
                <p className="mt-2 text-sm text-muted">
                    Вкажіть пошту, і ми надішлемо посилання для зміни пароля.
                </p>

                {sent ? (
                    <div
                        role="status"
                        className="mt-6 flex items-start gap-2 rounded-xl border border-ok/20 bg-ok/10 px-4 py-3 text-sm font-medium text-ok"
                    >
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                            Якщо така пошта зареєстрована, ми надіслали лист.
                            Перевірте вхідні повідомлення.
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
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value)
                                if (emailError) setEmailError('')
                            }}
                            error={emailError}
                        />

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={submitting}
                        >
                            {submitting ? 'Відправка...' : 'Надіслати лист'}
                        </Button>
                    </form>
                )}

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
