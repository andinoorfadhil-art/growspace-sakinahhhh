import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import Icon from '../Atoms/Icon';

export default function Dropdown({
    trigger = 'Menu',
    items = [],
    align = 'left',
    ariaLabel = 'Menu dropdown',
    activeHref = null,
    className = '',
    triggerClassName = '',
    menuClassName = '',
    children,
    ...props
}) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (!isOpen) {
            return undefined;
        }

        const handlePointerDown = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const closeMenu = () => setIsOpen(false);

    const itemClassName = (item) =>
        [
            'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm',
            activeHref !== null
                ? 'relative transition-all duration-200 active:scale-[0.97]'
                : 'transition-colors duration-200',
            item.variant === 'danger'
                ? 'text-[#F2A69B] hover:bg-[#F2A69B]/15'
                : 'text-[#FAF7F2] hover:bg-[#C8A86B]/15',
            activeHref !== null && item.href === activeHref
                ? 'font-semibold text-[#FAF7F2] bg-[#C8A86B]/15'
                : '',
            item.disabled
                ? 'pointer-events-none cursor-not-allowed opacity-50'
                : 'cursor-pointer',
        ]
            .filter(Boolean)
            .join(' ');

    return (
        <div
            ref={dropdownRef}
            className={`relative inline-block text-left ${className}`.trim()}
            {...props}
        >
            <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-label={ariaLabel}
                className={[
                    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full',
                    'border border-[#C8A86B]/40 bg-[#321F15]/85 px-4 py-2 text-xs font-medium',
                    'tracking-wide text-[#FAF7F2] shadow-inner transition-colors duration-200 hover:bg-[#3E271B]',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A86B]/70',
                    'focus-visible:ring-offset-2 focus-visible:ring-offset-[#21130C]',
                    triggerClassName,
                ].join(' ')}
            >
                <span>{trigger}</span>
                <Icon
                    name="chevron-down"
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {isOpen && (
                <div
                    role="menu"
                    aria-label={ariaLabel}
                    className={[
                        'absolute z-20 mt-2 min-w-48 rounded-xl border border-[#C8A86B]/40',
                        'bg-[#28170F]/95 p-1.5 text-[#FAF7F2] shadow-2xl backdrop-blur-xl',
                        align === 'right' ? 'right-0' : 'left-0',
                        menuClassName,
                    ].join(' ')}
                >
                    {children ??
                        items.map((item, index) => {
                            const key = item.key ?? `dropdown-item-${index}`;

                            if (item.separator) {
                                return (
                                    <div
                                        key={key}
                                        role="separator"
                                        className="my-1.5 h-px bg-[#C8A86B]/25"
                                    />
                                );
                            }

                            const content = (
                                <>
                                    {item.icon && (
                                        <Icon
                                            name={item.icon}
                                            className={[
                                                'h-4 w-4 shrink-0',
                                                item.variant === 'danger'
                                                    ? 'text-[#F2A69B]'
                                                    : 'text-[#D8B46C]',
                                            ].join(' ')}
                                        />
                                    )}
                                    <span>{item.label}</span>
                                    {activeHref !== null && item.href === activeHref && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-x-3 bottom-1 h-[2px] rounded-full bg-gradient-to-r from-[#C8A86B] via-[#F2D694] to-[#C8A86B] shadow-[0_0_8px_rgba(230,199,134,0.65)]"
                                        />
                                    )}
                                </>
                            );

                            const handleSelect = () => {
                                item.onClick?.();
                                closeMenu();
                            };

                            if (item.href) {
                                return (
                                    <Link
                                        key={key}
                                        href={item.href}
                                        role="menuitem"
                                        className={itemClassName(item)}
                                        onClick={handleSelect}
                                    >
                                        {content}
                                    </Link>
                                );
                            }

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    role="menuitem"
                                    disabled={item.disabled}
                                    className={itemClassName(item)}
                                    onClick={handleSelect}
                                >
                                    {content}
                                </button>
                            );
                        })}
                </div>
            )}
        </div>
    );
}
