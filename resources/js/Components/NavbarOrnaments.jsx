export function SwanEmblem({ className = '' }) {
    return (
        <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C8A86B]/45 bg-[#C8A86B]/12 shadow-inner ${className}`.trim()}
        >
            <svg
                viewBox="0 0 48 48"
                fill="none"
                aria-hidden="true"
                className="h-6 w-6"
            >
                <g
                    stroke="#F2D694"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M18.5 28.5c-1-5.6 1.6-10.7 6.9-14 2.9-1.8 6.1-2.1 9-1.2" />
                    <path d="M34.4 13.3c1.7.1 3.2 1 4 2.5-1 1.3-2.5 1.9-4.1 1.5" />
                    <path d="M38.4 15.8l4.2 1.1-4.1 1.4" />
                    <path d="M18.5 28.5c-4.7 0-8.6 2.7-9.8 6.3-1.3 3.9 2.2 7 7.6 7h10.4c5.3 0 8.9-2.9 8.9-6.3 0-2.1-1.4-3.9-3.6-4.9" />
                    <path d="M19.6 29.8c3.8-1.6 8.1-.8 11.4 2.1-3.1 3.1-7.4 4.5-12 4.1" />
                    <path d="M22.9 32c2.4-.4 4.7.2 6.6 1.7" />
                    <path d="M8 40.4c2.4-1.2 4.8-1.2 7.2 0 2.4 1.2 4.8 1.2 7.2 0 2.4-1.2 4.8-1.2 7.2 0 2.4 1.2 4.8 1.2 7.2 0" />
                    <path d="M12 43.3c2-1 4-1 6 0 2 1 4 1 6 0 2-1 4-1 6 0" />
                    <path d="M14.2 17.6c1.8-1.5 2.4-3.6 1.6-5.8 2.1.8 3.5 2.7 3.6 4.9-1.3 1.4-3.2 1.8-5.2.9Z" />
                    <path d="M15.8 16.7c-1.8.3-3.6-.3-4.9-1.8 1.9-1.2 4.1-1.2 6-.1" />
                </g>
            </svg>
        </span>
    );
}

export function FloralCornerFiligree({ position = 'left', className = '' }) {
    const sideClasses = position === 'right' ? 'right-0 scale-x-[-1]' : 'left-0';

    return (
        <svg
            viewBox="0 0 160 50"
            fill="none"
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 h-10 w-28 select-none opacity-30 ${sideClasses} ${className}`.trim()}
        >
            <g
                stroke="#F2D694"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M0 48c20-1.5 33-11 41-25 6-11 16-17 31-18" />
                <path d="M6 46c14-10 27-12 42-5" />
                <path d="M72 5c-2.5 4-2.4 8 .8 11.2" />
                <path d="M72 5c3.2 1.8 5.6 5.1 6.2 8.8" />
                <path d="M55 22c-5-1.6-9.2-4.8-11.6-9.3 5.3-.3 9.8 2 12.4 6" />
                <path d="M55 22c-1.4-4.8-.2-9.4 3.5-12.7 2.6 4.2 2.6 8.8 0 12.7" />
                <path d="M30 41c-3.7-3-5.2-7.2-4.1-11.8 4.3 1.8 7.2 5.3 8 9.8" />
                <path d="M30 41c.6-4.3 3.2-7.7 7.3-9.6 1.4 4.4.2 8.4-3 11.3" />
                <path d="M100 30c5.2-2.4 10.7-1.8 15.4 1.8-4.6 3.3-10 4.2-15.4 2.6" />
                <path d="M8 48h144" />
            </g>
        </svg>
    );
}
