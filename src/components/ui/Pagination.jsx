import Button from './Button'

function getPageItems(page, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, index) => index + 1)
    }

    const items = [1]
    const start = Math.max(2, page - 1)
    const end = Math.min(totalPages - 1, page + 1)

    if (start > 2) items.push('ellipsis-start')

    for (let number = start; number <= end; number += 1) {
        items.push(number)
    }

    if (end < totalPages - 1) items.push('ellipsis-end')

    items.push(totalPages)

    return items
}

export default function Pagination({ page, totalPages, onPageChange }) {
    if (totalPages <= 1) return null

    const items = getPageItems(page, totalPages)

    return (
        <nav
            aria-label="Пагінація"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
            <Button
                variant="secondary"
                size="sm"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
                aria-label="Попередня сторінка"
            >
                ←
            </Button>

            {items.map((item) =>
                typeof item === 'number' ? (
                    <Button
                        key={item}
                        variant={item === page ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => onPageChange(item)}
                        aria-current={item === page ? 'page' : undefined}
                    >
                        {item}
                    </Button>
                ) : (
                    <span key={item} className="px-2 text-neutral-400">
                        …
                    </span>
                )
            )}

            <Button
                variant="secondary"
                size="sm"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages}
                aria-label="Наступна сторінка"
            >
                →
            </Button>
        </nav>
    )
}
