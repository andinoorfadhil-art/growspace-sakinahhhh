export default function Input({
    type = 'text',
    error = false,
    className = '',
    ...props
}) {
    const borderClass = error
        ? 'border-red-700/60 focus:border-red-700 focus:ring-red-700/20'
        : 'border-sand focus:border-mocha focus:ring-gold/30';

    return (
        <input
            type={type}
            className={`w-full rounded-xl bg-ivory-light px-4 py-2.5 text-sm text-espresso placeholder:text-taupe/80 border ${borderClass} focus:outline-none focus:ring-2 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${className}`.trim()}
            {...props}
        />
    );
}
