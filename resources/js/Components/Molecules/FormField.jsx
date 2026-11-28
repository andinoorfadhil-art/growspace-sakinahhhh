import Icon from '../Atoms/Icon';
import Input from '../Atoms/Input';
import Label from '../Atoms/Label';

const CONTROL_BASE =
    'w-full rounded-xl bg-ivory-light px-4 py-2.5 text-sm text-espresso placeholder:text-taupe/80 border focus:outline-none focus:ring-2 transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed';

const BORDER_CLASSES = {
    normal: 'border-sand focus:border-mocha focus:ring-gold/30',
    error: 'border-red-700/60 focus:border-red-700 focus:ring-red-700/20',
};

export default function FormField({
    id,
    name,
    label,
    required = false,
    helper,
    error,
    as = 'input',
    options = [],
    className = '',
    inputClassName = '',
    labelClassName = '',
    children,
    ...inputProps
}) {
    const fieldId = id ?? name;
    const hasError = Boolean(error);
    const errorMessage = typeof error === 'string' ? error : 'Input tidak valid';
    const describedBy = [
        helper && !hasError ? `${fieldId}-helper` : null,
        hasError ? `${fieldId}-error` : null,
    ]
        .filter(Boolean)
        .join(' ');

    const sharedProps = {
        id: fieldId,
        name: name ?? fieldId,
        required,
        'aria-invalid': hasError || undefined,
        'aria-describedby': describedBy || undefined,
    };

    const controlClassName = `${CONTROL_BASE} ${hasError ? BORDER_CLASSES.error : BORDER_CLASSES.normal} ${inputClassName}`.trim();

    let control;

    if (as === 'select') {
        control = (
            <div className="relative">
                <select
                    {...sharedProps}
                    {...inputProps}
                    className={`${controlClassName} appearance-none pr-10`.trim()}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                    {children}
                </select>
                <Icon
                    name="chevron-down"
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
                />
            </div>
        );
    } else if (as === 'textarea') {
        control = (
            <textarea {...sharedProps} {...inputProps} className={controlClassName} />
        );
    } else {
        control = (
            <Input
                {...sharedProps}
                {...inputProps}
                error={hasError}
                className={inputClassName}
            />
        );
    }

    return (
        <div className={`w-full ${className}`.trim()}>
            {label && (
                <Label
                    htmlFor={fieldId}
                    required={required}
                    className={labelClassName}
                >
                    {label}
                </Label>
            )}

            {control}

            {helper && !hasError && (
                <p id={`${fieldId}-helper`} className="mt-1.5 text-xs text-taupe">
                    {helper}
                </p>
            )}

            {hasError && (
                <p
                    id={`${fieldId}-error`}
                    role="alert"
                    className="mt-1.5 flex items-start gap-1.5 text-xs text-[#7A3229]"
                >
                    <Icon name="x-circle" className="mt-px h-3.5 w-3.5 shrink-0" />
                    <span>{errorMessage}</span>
                </p>
            )}
        </div>
    );
}
