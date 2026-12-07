import { useState } from 'react'
import Button from '../ui/Button'
import { CheckIcon } from '../ui/Icons'

export default function ProductFilters({
    brands = [],
    selectedBrands,
    minPrice,
    maxPrice,
    onToggleBrand,
    onApplyPrice,
    onReset,
}) {
    const [minInput, setMinInput] = useState(minPrice ?? '')
    const [maxInput, setMaxInput] = useState(maxPrice ?? '')

    function commitPrice() {
        const nextMin = minInput.trim()
        const nextMax = maxInput.trim()

        if (
            nextMin === String(minPrice ?? '') &&
            nextMax === String(maxPrice ?? '')
        ) {
            return
        }

        onApplyPrice(nextMin, nextMax)
    }

    function handleSubmit(event) {
        event.preventDefault()
        commitPrice()
    }

    return (
        <div className="space-y-6 rounded-2xl border border-line bg-white p-5 shadow-soft">
            <fieldset>
                <legend className="text-sm font-semibold text-ink">
                    Бренд
                </legend>
                <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                    {brands.length === 0 ? (
                        <p className="text-sm text-muted">
                            Немає доступних брендів
                        </p>
                    ) : (
                        brands.map((brand) => {
                            const checked = selectedBrands.includes(brand.slug)

                            return (
                                <label
                                    key={brand.slug}
                                    className="flex cursor-pointer items-center gap-2.5 text-sm text-muted"
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => onToggleBrand(brand.slug)}
                                        className="peer sr-only"
                                    />
                                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-md border border-line bg-white text-cream motion-safe:transition-colors peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                                        {checked && (
                                            <CheckIcon className="h-3 w-3" />
                                        )}
                                    </span>
                                    <span>{brand.name}</span>
                                </label>
                            )
                        })
                    )}
                </div>
            </fieldset>

            <form onSubmit={handleSubmit}>
                <h3 className="text-sm font-semibold text-ink">Ціна, ₴</h3>
                <div className="mt-3 flex items-center gap-2">
                    <input
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={minInput}
                        onChange={(event) => setMinInput(event.target.value)}
                        onBlur={commitPrice}
                        placeholder="від"
                        aria-label="Ціна від"
                        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent-soft"
                    />
                    <span className="text-muted">—</span>
                    <input
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={maxInput}
                        onChange={(event) => setMaxInput(event.target.value)}
                        onBlur={commitPrice}
                        placeholder="до"
                        aria-label="Ціна до"
                        className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent-soft"
                    />
                </div>
            </form>

            <Button
                variant="outline"
                size="sm"
                onClick={onReset}
                className="w-full"
            >
                Скинути
            </Button>
        </div>
    )
}
