const VARIANTS = {
    sand: 'bg-sand/50 text-espresso border border-taupe/25',
    ivory: 'bg-ivory-light text-mocha border border-sand',
    mocha: 'bg-mocha text-ivory-light',
    gold: 'bg-gold/15 text-espresso border border-gold/40',
    espresso: 'bg-espresso text-ivory',
    success: 'bg-[#E5ECE4] text-[#2F4A33] border border-[#B8CBB6]',
    warning: 'bg-[#F3E9D2] text-[#6B4E1B] border border-[#DFC690]',
    danger: 'bg-[#F2E0DC] text-[#7A3229] border border-[#D8B2AA]',
};

export default function Badge({
    variant = 'sand',
    className = '',
    children,
    ...props
}) {
    const classes = `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] ${VARIANTS[variant] ?? VARIANTS.sand} ${className}`.trim();

    return (
        <span className={classes} {...props}>
            {children}
        </span>
    );
}
