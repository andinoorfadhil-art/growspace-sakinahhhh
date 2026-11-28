import Button from '../Atoms/Button';
import Icon from '../Atoms/Icon';

const DEFAULT_HIGHLIGHTS = [
    { icon: 'book-open', label: 'Kajian & ilmu' },
    { icon: 'users', label: 'Ukhuwah' },
    { icon: 'sparkles', label: 'Tumbuh bersama' },
];

export default function HeroSection({
    eyebrow = 'Ruang tumbuh keluarga Muslimah',
    title = 'Tumbuh pelan, tumbuh bersama.',
    description = 'Temukan kajian, cerita, dan pertemuan yang menghangatkan hari-harimu di GrowSpace Sakinah Jambi.',
    primaryAction = { label: 'Jelajahi kegiatan', href: '/events' },
    secondaryAction = { label: 'Baca artikel', href: '/articles' },
    highlights = DEFAULT_HIGHLIGHTS,
    className = '',
}) {
    return (
        <section
            className={`relative overflow-hidden rounded-3xl border border-taupe/25 bg-linear-to-br from-ivory-light via-ivory to-sand/40 px-6 py-14 shadow-editorial sm:px-12 sm:py-20 ${className}`.trim()}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border border-gold/20"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full border border-taupe/20"
            />

            <div className="relative max-w-2xl space-y-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-espresso">
                    <Icon name="sparkles" className="h-3.5 w-3.5 text-gold" />
                    {eyebrow}
                </span>

                <h1 className="font-serif text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
                    {title}
                </h1>

                <p className="max-w-xl text-sm leading-relaxed text-mocha/90 sm:text-base">
                    {description}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                    {primaryAction && (
                        <Button href={primaryAction.href} variant="gold" size="md">
                            {primaryAction.label}
                            <Icon name="arrow-right" className="h-4 w-4" />
                        </Button>
                    )}
                    {secondaryAction && (
                        <Button href={secondaryAction.href} variant="outline" size="md">
                            {secondaryAction.label}
                        </Button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 text-xs text-taupe">
                    {highlights.map((highlight) => (
                        <span key={highlight.label} className="inline-flex items-center gap-2">
                            <Icon name={highlight.icon} className="h-4 w-4 text-gold" />
                            {highlight.label}
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}
