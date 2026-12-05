import { useState } from 'react';
import Button from '../Atoms/Button';
import Icon from '../Atoms/Icon';
import Input from '../Atoms/Input';

export default function SearchBar({
    id = 'growspace-search',
    name = 'q',
    value,
    defaultValue = '',
    placeholder = 'Cari kegiatan, artikel, atau topik...',
    onChange,
    onValueChange,
    onSearch,
    onReset,
    searchLabel = 'Cari',
    resetLabel = 'Reset',
    resetClassName = '',
    disabled = false,
    className = '',
    inputClassName = '',
    ...props
}) {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const query = isControlled ? value : internalValue;

    const updateValue = (nextValue, event) => {
        if (!isControlled) {
            setInternalValue(nextValue);
        }

        onChange?.(event);
        onValueChange?.(nextValue);
    };

    const handleChange = (event) => {
        updateValue(event.target.value, event);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        onSearch?.(query);
    };

    const handleReset = () => {
        updateValue('');
        onReset?.();
    };

    return (
        <form
            role="search"
            onSubmit={handleSubmit}
            className={`flex flex-col gap-3 sm:flex-row sm:items-center ${className}`.trim()}
            {...props}
        >
            <div className="relative flex-1">
                <Icon
                    name="search"
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe"
                />
                <Input
                    id={id}
                    name={name}
                    type="search"
                    value={query}
                    placeholder={placeholder}
                    disabled={disabled}
                    onChange={handleChange}
                    className={`pl-11 ${inputClassName}`.trim()}
                />
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <Button type="submit" variant="primary" size="sm" disabled={disabled}>
                    {searchLabel}
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={resetClassName}
                    onClick={handleReset}
                    disabled={disabled}
                >
                    {resetLabel}
                </Button>
            </div>
        </form>
    );
}

