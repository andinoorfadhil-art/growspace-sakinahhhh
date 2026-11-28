import { Link } from '@inertiajs/react';

const VARIANTS = {
    primary: 'bg-espresso text-ivory hover:bg-mocha shadow-sm',
    secondary: 'bg-sand/60 text-espresso hover:bg-sand border border-taupe/30',
    outline: 'border border-espresso/30 text-espresso hover:border-espresso hover:bg-espresso/5',
    ghost: 'text-mocha hover:text-espresso hover:bg-sand/30',
    gold: 'bg-gold text-ivory-light hover:bg-mocha shadow-sm',
};

const SIZES = {
    sm: 'text-xs px-4 py-2',
    md: 'text-sm px-6 py-2.5',
    lg: 'text-sm px-8 py-3.5',
};

export default function Button({
    variant = 'primary',
    size = 'md',
    href = null,
    type = 'button',
    className = '',
    children,
    ...props
}) {
    const base =
        'inline-flex items-center justify-center gap-2 font-sans font-medium tracking-wide transition-all duration-300 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

    const classes = `${base} ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size] ?? SIZES.md} ${className}`.trim();

    if (href) {
        return (
            <Link href={href} className={classes} {...props}>
                {children}
            </Link>
        );
    }

    return (
        <button type={type} className={classes} {...props}>
            {children}
        </button>
    );
}
