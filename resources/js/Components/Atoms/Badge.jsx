const VARIANTS = {
    sand: 'bg-sand text-espresso border border-sand',
    ivory: 'bg-ivory text-espresso border border-sand',
    mocha: 'bg-mocha text-ivory',
    gold: 'bg-gold text-espresso border border-gold',
    espresso: 'bg-espresso text-ivory',
    success: 'bg-gold/20 text-espresso border border-gold/50',
    warning: 'bg-sand/60 text-espresso border border-sand',
    danger: 'bg-mocha text-ivory border border-mocha',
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
