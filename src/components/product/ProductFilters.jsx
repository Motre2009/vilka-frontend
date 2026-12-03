import { useState } from 'react'
import Button from '../ui/Button'

export default function ProductFilters({
    brands,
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
        <div className="space-y-6">
            <fieldset>
                <legend className="text-sm font-semibold text-neutral-900">
                    Бренд
                </legend>
                <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                    {brands.length === 0 ? (
                        <p className="text-sm text-neutral-500">
                            Немає доступних брендів
                        </p>
                    ) : (
                        brands.map((brand) => (
                            <label
                                key={brand}
                                className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedBrands.includes(brand)}
                                    onChange={() => onToggleBrand(brand)}
                                    className="h-4 w-4 rounded border-neutral-300 text-orange-500 focus:ring-orange-400"
                                />
                                <span>{brand}</span>
                            </label>
                        ))
                    )}
                </div>
            </fieldset>

            <form onSubmit={handleSubmit}>
                <h3 className="text-sm font-semibold text-neutral-900">
                    Ціна, ₴
                </h3>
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
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                    />
                    <span className="text-neutral-400">—</span>
                    <input
                        type="number"
                        min="0"
                        inputMode="numeric"
                        value={maxInput}
                        onChange={(event) => setMaxInput(event.target.value)}
                        onBlur={commitPrice}
                        placeholder="до"
                        aria-label="Ціна до"
                        className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-100"
                    />
                </div>
            </form>

            <Button
                variant="secondary"
                size="sm"
                onClick={onReset}
                className="w-full"
            >
                Скинути
            </Button>
        </div>
    )
}
