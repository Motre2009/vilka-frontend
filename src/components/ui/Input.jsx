import { useId, useState } from 'react'

export default function Input({
    label,
    error,
    id,
    type = 'text',
    className = '',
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
                className="block text-sm font-medium text-neutral-700"
            >
                {label}
            </label>

            <div className="relative mt-1.5">
                <input
                    id={inputId}
                    type={inputType}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    className={`w-full rounded-lg border px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 ${
                        isPassword ? 'pr-20' : ''
                    } ${
                        error
                            ? 'border-red-400 focus:border-red-400 focus:ring-red-100'
                            : 'border-neutral-200 focus:border-orange-400 focus:ring-orange-100'
                    }`}
                    {...props}
                />

                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setIsPasswordVisible((value) => !value)}
                        aria-label={
                            isPasswordVisible
                                ? 'Сховати пароль'
                                : 'Показати пароль'
                        }
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium text-neutral-500 transition-colors hover:text-orange-600"
                    >
                        {isPasswordVisible ? 'Сховати' : 'Показати'}
                    </button>
                )}
            </div>

            {error && (
                <p id={errorId} className="mt-1.5 text-sm text-red-600">
                    {error}
                </p>
            )}
        </div>
    )
}
