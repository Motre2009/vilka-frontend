function Icon({ className = '', children }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            {children}
        </svg>
    )
}

export function SearchIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </Icon>
    )
}

export function MenuIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M4 6h16M4 12h16M4 18h16" />
        </Icon>
    )
}

export function CloseIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M6 6l12 12M18 6 6 18" />
        </Icon>
    )
}

export function TruckIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M3 6h10v9H3z" />
            <path d="M13 9h4l4 4v2h-8" />
            <circle cx="7" cy="18" r="2" />
            <circle cx="18" cy="18" r="2" />
        </Icon>
    )
}

export function ShieldIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z" />
            <path d="m9 12 2 2 4-4" />
        </Icon>
    )
}

export function RefreshIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M20 12a8 8 0 0 1-13.5 5.8L4 16" />
            <path d="M4 12a8 8 0 0 1 13.5-5.8L20 8" />
            <path d="M4 21v-5h5" />
            <path d="M20 3v5h-5" />
        </Icon>
    )
}

export function WalletIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2" />
            <rect x="3" y="7" width="18" height="12" rx="2" />
            <path d="M16 13h2" />
        </Icon>
    )
}

export function CartIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M6 8h12l-1 12H7L6 8Z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </Icon>
    )
}

export function StarIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="m12 3 2.7 5.5 6 .9-4.4 4.3 1 6-5.3-2.9-5.3 2.9 1-6L3.3 9.4l6-.9L12 3Z" />
        </Icon>
    )
}

export function CheckIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="m5 12 5 5L20 7" />
        </Icon>
    )
}

export function ArrowRightIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M4 12h15" />
            <path d="m13 5 7 7-7 7" />
        </Icon>
    )
}

export function FilterIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M4 5h16" />
            <path d="M7 12h10" />
            <path d="M10 19h4" />
        </Icon>
    )
}

export function ChevronIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="m9 6 6 6-6 6" />
        </Icon>
    )
}

export function PlugIcon({ className = '' }) {
    return (
        <Icon className={className}>
            <path d="M9 3v5M15 3v5" />
            <path d="M6 8h12v3.5a6 6 0 0 1-12 0V8Z" />
            <path d="M12 17.5V21" />
        </Icon>
    )
}
