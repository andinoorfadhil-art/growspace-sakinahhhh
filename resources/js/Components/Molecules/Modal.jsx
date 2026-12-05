import { useEffect } from 'react';
import Icon from '../Atoms/Icon';

const SIZES = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
};

export default function Modal({
    open,
    onClose,
    title,
    subtitle,
    children,
    footer,
    size = 'md',
    ariaLabel,
}) {
    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const handleKeyDown = (keyEvent) => {
            if (keyEvent.key === 'Escape') {
                onClose?.();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose, open]);

    if (!open) {
        return null;
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel ?? title}
            onClick={onClose}
            className="fixed inset-0 z-60 flex items-start justify-center overflow-y-auto bg-espresso/50 p-4 py-10"
        >
            <div
                onClick={(clickEvent) => clickEvent.stopPropagation()}
                className={`w-full ${SIZES[size] ?? SIZES.md} rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card shadow-editorial`.trim()}
            >
                <div className="flex items-start justify-between gap-4 border-b border-sand/70 px-6 py-5">
                    <div>
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            {title}
                        </h2>
                        {subtitle && (
                            <p className="mt-1 text-xs leading-relaxed text-mocha/80">
                                {subtitle}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup"
                        className="cursor-pointer rounded-full p-1 text-taupe transition-colors hover:bg-sand/40 hover:text-espresso"
                    >
                        <Icon name="x" className="h-5 w-5" />
                    </button>
                </div>

                <div className="max-h-[70vh] overflow-y-auto px-6 py-6">{children}</div>

                {footer && (
                    <div className="flex flex-wrap justify-end gap-3 border-t border-sand/70 px-6 py-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}

