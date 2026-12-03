import { Link } from 'react-router-dom'

const variants = {
    primary: 'bg-orange-500 text-white hover:bg-orange-600 focus-visible:ring-orange-500',
    secondary: 'bg-orange-50 text-orange-700 hover:bg-orange-100 focus-visible:ring-orange-500',
    ghost: 'bg-transparent text-neutral-700 hover:bg-neutral-100 focus-visible:ring-neutral-400',
    light: 'bg-white text-orange-600 hover:bg-orange-50 focus-visible:ring-white',
}

const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
}

export default function Button({
    variant = 'primary',
    size = 'md',
    to,
    className = '',
    children,
    ...props
}) {
    const classes = [
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
    ].join(' ')

    if (to) {
        return (
            <Link to={to} className={classes} {...props}>
                {children}
            </Link>
        )
    }

    return (
        <button type="button" className={classes} {...props}>
            {children}
        </button>
    )
}
