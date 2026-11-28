import Icon from '../Atoms/Icon';

const ACCENTS = {
    espresso: 'bg-espresso/10 text-espresso',
    mocha: 'bg-mocha/10 text-mocha',
    taupe: 'bg-taupe/20 text-taupe',
    sand: 'bg-sand/50 text-espresso',
    ivory: 'bg-ivory text-mocha',
    'ivory-light': 'bg-ivory-light text-mocha border border-sand',
    gold: 'bg-gold/15 text-gold',
};

const TRENDS = {
    up: { icon: 'check-circle', className: 'text-[#2F4A33]' },
    down: { icon: 'x-circle', className: 'text-[#7A3229]' },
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
            className={`rounded-2xl border border-taupe/25 bg-ivory-light p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-editorial ${className}`.trim()}
            {...props}
        >
            <div className="flex items-start justify-between gap-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mocha">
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
