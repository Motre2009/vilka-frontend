import { Link } from 'react-router-dom'

const variants = {
    primary: 'bg-accent text-ink hover:bg-accent-dark',
    secondary: 'bg-ink text-cream hover:bg-ink/90',
    outline: 'border border-line bg-white text-ink hover:bg-sand',
    ghost: 'bg-transparent text-ink hover:bg-sand',
    light: 'border border-line bg-white text-ink hover:bg-sand',
}

const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-6 py-3 text-base',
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
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold motion-safe:transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant] ?? variants.primary,
        sizes[size] ?? sizes.md,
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
