import { useRef } from 'react'

export default function Tabs({
    tabs,
    activeId,
    onChange,
    panels = {},
    label = 'Інформація про товар',
}) {
    const tabRefs = useRef([])

    function activate(index) {
        const tab = tabs[index]
        if (!tab) return

        onChange(tab.id)
        tabRefs.current[index]?.focus()
    }

    function handleKeyDown(event, index) {
        if (tabs.length === 0) return

        if (event.key === 'ArrowRight') {
            event.preventDefault()
            activate((index + 1) % tabs.length)
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault()
            activate((index - 1 + tabs.length) % tabs.length)
        } else if (event.key === 'Home') {
            event.preventDefault()
            activate(0)
        } else if (event.key === 'End') {
            event.preventDefault()
            activate(tabs.length - 1)
        }
    }

    return (
        <div>
            <div
                role="tablist"
                aria-label={label}
                className="flex gap-6 overflow-x-auto border-b border-line"
            >
                {tabs.map((tab, index) => {
                    const selected = tab.id === activeId

                    return (
                        <button
                            key={tab.id}
                            ref={(node) => {
                                tabRefs.current[index] = node
                            }}
                            id={`tab-${tab.id}`}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-controls={`panel-${tab.id}`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => onChange(tab.id)}
                            onKeyDown={(event) => handleKeyDown(event, index)}
                            className={`relative shrink-0 border-b-2 px-1 pb-3 pt-1 text-sm font-medium motion-safe:transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                                selected
                                    ? 'border-accent text-ink'
                                    : 'border-transparent text-muted hover:text-ink'
                            }`}
                        >
                            {tab.label}
                            {tab.count != null && (
                                <>
                                    {' '}
                                    <span
                                        className={`text-xs font-normal ${
                                            selected ? 'text-ink' : 'text-muted'
                                        }`}
                                    >
                                        ({tab.count})
                                    </span>
                                </>
                            )}
                        </button>
                    )
                })}
            </div>

            {tabs.map((tab) => (
                <div
                    key={tab.id}
                    id={`panel-${tab.id}`}
                    role="tabpanel"
                    aria-labelledby={`tab-${tab.id}`}
                    hidden={tab.id !== activeId}
                    tabIndex={0}
                    className="pt-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                    {tab.id === activeId ? panels[tab.id] : null}
                </div>
            ))}
        </div>
    )
}
