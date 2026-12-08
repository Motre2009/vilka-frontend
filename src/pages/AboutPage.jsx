import Button from '../components/ui/Button'
import { CheckIcon } from '../components/ui/Icons'

const FEATURES = [
    'Каталог із фільтрами, сортуванням і пагінацією в URL',
    'Сторінка товару з галереєю та схожими товарами',
    'Форми входу й реєстрації з валідацією',
    'Адаптивна верстка для мобільних і десктопа',
]

const TECH = ['React', 'Vite', 'React Router', 'Tailwind CSS']

const teamLinkClass =
    'text-ink underline decoration-accent underline-offset-4 motion-safe:transition-colors hover:text-accent-dark'

export default function AboutPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Vilka</p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Про проєкт
            </h1>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8 lg:col-span-2">
                    <h2 className="text-2xl font-semibold text-ink sm:text-3xl">Ідея</h2>
                    <p className="mt-3 max-w-3xl text-sm text-muted sm:text-base">
                        Назва Vilka походить від слова «вилка» — штепсельна. Слоган проєкту — «Підключайся»: до техніки,
                        яка спрощує життя. Це демонстраційний магазин електроніки, створений у навчальних цілях.
                    </p>
                </section>

                <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
                    <h2 className="text-2xl font-semibold text-ink sm:text-3xl">Що вміє</h2>
                    <ul className="mt-4 space-y-3">
                        {FEATURES.map((item) => (
                            <li key={item} className="flex items-start gap-3">
                                <span className="mt-0.5 rounded-full bg-accent-soft p-1 text-ink">
                                    <CheckIcon className="h-4 w-4" />
                                </span>
                                <span className="text-sm text-muted">{item}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
                    <h2 className="text-2xl font-semibold text-ink sm:text-3xl">Технології</h2>
                    <ul className="mt-4 flex flex-wrap gap-2">
                        {TECH.map((tech) => (
                            <li
                                key={tech}
                                className="rounded-full border border-line bg-sand px-3 py-1 text-sm font-medium text-ink"
                            >
                                {tech}
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8 lg:col-span-2">
                    <h2 className="text-2xl font-semibold text-ink sm:text-3xl">Команда</h2>
                    <p className="mt-3 text-sm text-muted sm:text-base">
                        Фронтенд: Motre{' · '}
                        <a
                            href="https://github.com/Motre2009/vilka-frontend"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="GitHub фронтенду"
                            className={teamLinkClass}
                        >
                            GitHub
                        </a>
                    </p>
                    <p className="mt-1 text-sm text-muted sm:text-base">
                        Бекенд: UTUBMIR{' · '}
                        <a
                            href="https://github.com/UTUBMIR/vilka-backend"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="GitHub бекенду"
                            className={teamLinkClass}
                        >
                            GitHub
                        </a>
                    </p>
                </section>
            </div>

            <Button to="/catalog" size="lg" className="mt-8">
                До каталогу
            </Button>
        </div>
    )
}
