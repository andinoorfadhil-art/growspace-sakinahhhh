import Icon from '../Atoms/Icon';

export default function CoverPlaceholder({
    label = 'Growspace',
    icon = 'sparkles',
    className = '',
}) {
    return (
        <div
            className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-linear-to-br from-[#F4EFE6] to-[#EAE1D3] ${className}`.trim()}
        >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-ivory-light/70 text-gold/70">
                <Icon name={icon} className="h-5 w-5" />
            </span>
            <span className="max-w-[85%] truncate text-center font-serif text-[11px] uppercase tracking-[0.18em] text-mocha/60">
                {label}
            </span>
        </div>
    );
}
