export default function Skeleton({ className = '' }) {
    return (
        <div
            aria-hidden="true"
            className={`bg-sand motion-safe:animate-pulse ${className}`}
        />
    )
}
