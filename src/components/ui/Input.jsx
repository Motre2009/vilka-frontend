import { useId, useState } from 'react'

export default function Input({
    label,
    error,
    id,
    type = 'text',
    className = '',
    showPasswordToggle = true,
    ...props
}) {
    const autoId = useId()
    const inputId = id ?? autoId
    const errorId = `${inputId}-error`

    const [isPasswordVisible, setIsPasswordVisible] = useState(false)
    const isPassword = type === 'password'
    const inputType = isPassword && isPasswordVisible ? 'text' : type

    return (
        <div className={className}>
            <label
                htmlFor={inputId}
                className="block text-sm font-medium text-ink"
            >
                {label}
            </label>

            <div className="relative mt-1.5">
                <input
                    id={inputId}
                    type={inputType}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={`w-full rounded-xl border bg-white px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 ${
                        isPassword ? 'pr-20' : ''
                    } ${
                        error
                            ? 'border-danger focus:border-danger focus:ring-danger/20'
                            : 'border-line focus:border-ink focus:ring-accent-soft'
                    }`}
                    {...props}
                />

                {isPassword && showPasswordToggle && (
                    <button
                        type="button"
                        onClick={() => setIsPasswordVisible((value) => !value)}
                        aria-label={
                            isPasswordVisible
                                ? 'Сховати пароль'
                                : 'Показати пароль'
                        }
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium text-muted motion-safe:transition-colors hover:text-ink"
                    >
                        {isPasswordVisible ? 'Сховати' : 'Показати'}
                    </button>
                )}
            </div>

            {error && (
                <p id={errorId} className="mt-1.5 text-sm text-danger">
                    {error}
                </p>
            )}
        </div>
    )
}
