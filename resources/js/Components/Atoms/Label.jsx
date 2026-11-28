export default function Label({
    htmlFor,
    required = false,
    className = '',
    children,
    ...props
}) {
    return (
        <label
            htmlFor={htmlFor}
            className={`block text-xs font-semibold uppercase tracking-[0.1em] text-mocha mb-1.5 ${className}`.trim()}
            {...props}
        >
            {children}
            {required && <span className="text-gold ml-0.5">*</span>}
        </label>
    );
}
