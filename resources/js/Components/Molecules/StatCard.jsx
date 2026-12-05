import Icon from '../Atoms/Icon';

const ACCENTS = {
    espresso: 'bg-espresso text-ivory',
    mocha: 'bg-mocha text-ivory',
    taupe: 'bg-taupe/25 text-espresso',
    sand: 'bg-sand/60 text-espresso',
    ivory: 'bg-ivory text-espresso',
    'ivory-light': 'bg-ivory-light text-espresso border border-sand',
    gold: 'bg-gold text-espresso',
};

const TRENDS = {
    up: { icon: 'check-circle', className: 'text-mocha' },
    down: { icon: 'x-circle', className: 'text-mocha' },
    neutral: { icon: 'sparkles', className: 'text-taupe' },
};

export default function StatCard({
    label = 'Statistik',
    value = '0',
    icon = 'sparkles',
    accent = 'gold',
    note,
    trend = 'neutral',
    className = '',
    ...props
}) {
    const trendStyle = TRENDS[trend] ?? TRENDS.neutral;

    return (
        <div
            className={`rounded-2xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-editorial ${className}`.trim()}
            {...props}
        >
            <div className="flex items-start justify-between gap-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-taupe">
                    {label}
                </p>
                <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${ACCENTS[accent] ?? ACCENTS.gold}`.trim()}
                >
                    {typeof icon === 'string' ? (
                        <Icon name={icon} className="h-5 w-5" />
                    ) : (
                        icon
                    )}
                </span>
            </div>

            <p className="mt-5 font-serif text-3xl font-semibold leading-none text-espresso">
                {value}
            </p>

            {note && (
                <p
                    className={`mt-4 flex items-center gap-1.5 text-xs ${trendStyle.className}`.trim()}
                >
                    <Icon name={trendStyle.icon} className="h-3.5 w-3.5 shrink-0" />
                    <span>{note}</span>
                </p>
            )}
        </div>
    );
}
