export default function Logo({ variant = 'dark', className = '' }) {
    const textColor = variant === 'light' ? 'text-cream' : 'text-ink'

    return (
        <span
            className={`inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight ${textColor} ${className}`}
        >
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-6 w-6 text-accent"
            >
                <path d="M9 3v5M15 3v5" />
                <path d="M6 8h12v3.5a6 6 0 0 1-12 0V8Z" />
                <path d="M12 17.5V21" />
            </svg>
            <span>Vilka</span>
        </span>
    )
}
