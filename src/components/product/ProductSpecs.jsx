function SpecList({ entries }) {
    return (
        <dl className="grid gap-x-8 lg:grid-cols-2">
            {entries.map(([key, value]) => (
                <div
                    key={key}
                    className="flex items-baseline justify-between gap-4 border-b border-dotted border-line py-2.5"
                >
                    <dt className="text-sm text-muted">{key}</dt>
                    <dd className="min-w-0 break-words text-right text-sm font-medium text-ink">
                        {value == null || value === '' ? '—' : String(value)}
                    </dd>
                </div>
            ))}
        </dl>
    )
}

export default function ProductSpecs({ specs }) {
    const entries = Object.entries(specs ?? {})

    if (entries.length === 0) {
        return (
            <p className="text-sm text-muted">
                Характеристики для цього товару ще не додано.
            </p>
        )
    }

    return (
        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            {entries.length > 6 ? (
                <div className="space-y-8">
                    <section>
                        <h3 className="text-base font-semibold text-ink">Основні</h3>
                        <div className="mt-3">
                            <SpecList entries={entries.slice(0, 6)} />
                        </div>
                    </section>
                    <section>
                        <h3 className="text-base font-semibold text-ink">Додаткові</h3>
                        <div className="mt-3">
                            <SpecList entries={entries.slice(6)} />
                        </div>
                    </section>
                </div>
            ) : (
                <SpecList entries={entries} />
            )}
        </div>
    )
}
