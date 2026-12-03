const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-10 w-10 border-4',
}

export default function Spinner({ size = 'md', className = '' }) {
    return (
        <span role="status" aria-label="Завантаження">
            <span
                className={`inline-block animate-spin rounded-full border-orange-200 border-t-orange-500 ${sizes[size]} ${className}`}
            />
        </span>
    )
}
