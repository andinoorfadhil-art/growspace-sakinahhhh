export default function Input({
    type = 'text',
    error = false,
    className = '',
    ...props
}) {
    const borderClass = error
        ? 'border-mocha/50 focus:border-mocha focus:ring-sand/30'
        : 'border-sand focus:border-gold focus:ring-gold/30';

    return (
        <input
            type={type}
            className={`w-full rounded-xl bg-ivory-light px-4 py-2.5 text-sm text-espresso placeholder:text-taupe border ${borderClass} focus:outline-none focus:ring-2 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${className}`.trim()}
            {...props}
        />
    );
}
