const SIZES = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
};

function getInitials(name = 'Muslimah Sakinah') {
    return name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('');
}

export default function Avatar({
    name = 'Muslimah Sakinah',
    src = null,
    alt = null,
    size = 'md',
    className = '',
    ...props
}) {
    const sizeClass = SIZES[size] ?? SIZES.md;

    if (src) {
        return (
            <img
                src={src}
                alt={alt || name}
                className={`inline-block rounded-full object-cover border border-taupe/30 bg-sand/40 shrink-0 ${sizeClass} ${className}`.trim()}
                {...props}
            />
        );
    }

    return (
        <div
            aria-label={name}
            className={`inline-flex items-center justify-center rounded-full bg-sand/70 text-espresso font-serif font-semibold border border-taupe/30 shrink-0 ${sizeClass} ${className}`.trim()}
            {...props}
        >
            {getInitials(name)}
        </div>
    );
}
