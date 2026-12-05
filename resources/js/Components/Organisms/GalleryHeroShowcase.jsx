import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../Atoms/Icon';

const TRANSITION_MS = 600;
const VISIBLE_CARD_COUNT = 5;
const SWIPE_THRESHOLD = 48;

function padNumber(value) {
    return String(value).padStart(2, '0');
}

export default function GalleryHeroShowcase({
    items = [],
    eyebrow = 'Galeri Komunitas',
    onPrimaryAction,
    onDetailAction,
    primaryActionLabel = 'Buka detail',
    primaryIcon = 'arrow-right',
    detailButtonLabel = 'Lihat Detail',
    renderActions,
    emptyState = null,
    className = '',
}) {
    const safeItems = useMemo(() => (items ?? []).filter(Boolean), [items]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [transition, setTransition] = useState(null);
    const [sectionHeight, setSectionHeight] = useState('100dvh');
    const sectionRef = useRef(null);
    const transitionTimer = useRef(null);
    const touchStart = useRef(null);

    const count = safeItems.length;
    const currentIndex = count > 0 ? activeIndex % count : 0;
    const activeItem = safeItems[currentIndex] ?? null;
    const displayIndex = transition ? transition.targetIndex : currentIndex;
    const isAnimating = Boolean(transition);

    useEffect(() => {
        setActiveIndex(0);
        setTransition(null);

        if (transitionTimer.current) {
            window.clearTimeout(transitionTimer.current);
            transitionTimer.current = null;
        }
    }, [safeItems]);

    useEffect(() => {
        if (typeof window === 'undefined' || safeItems.length === 0) {
            return;
        }

        const match = /^#gallery-(.+)$/.exec(window.location.hash ?? '');

        if (!match) {
            return;
        }

        const targetIndex = safeItems.findIndex(
            (item) => String(item.id) === match[1],
        );

        if (targetIndex > 0) {
            setActiveIndex(targetIndex);
        }
    }, [safeItems]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }

        const updateHeight = () => {
            const header = document.querySelector('header');
            const headerHeight = header
                ? Math.round(header.getBoundingClientRect().height)
                : 0;

            setSectionHeight(`calc(100dvh - ${headerHeight}px)`);
        };

        updateHeight();
        window.addEventListener('resize', updateHeight);

        const header = document.querySelector('header');
        const observer =
            header && typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(updateHeight)
                : null;

        observer?.observe(header);

        return () => {
            window.removeEventListener('resize', updateHeight);
            observer?.disconnect();
        };
    }, []);

    useEffect(
        () => () => {
            if (transitionTimer.current) {
                window.clearTimeout(transitionTimer.current);
            }
        },
        [],
    );

    const beginTransition = (targetIndex) => {
        if (count <= 1 || isAnimating) {
            return;
        }

        const nextIndex = ((targetIndex % count) + count) % count;

        if (nextIndex === currentIndex) {
            return;
        }

        setTransition({
            targetIndex: nextIndex,
            item: safeItems[nextIndex],
        });

        if (transitionTimer.current) {
            window.clearTimeout(transitionTimer.current);
        }

        transitionTimer.current = window.setTimeout(() => {
            setActiveIndex(nextIndex);
            setTransition(null);
            transitionTimer.current = null;
        }, TRANSITION_MS);
    };

    const handleKeyDown = (event) => {
        if (
            event.target instanceof Element &&
            event.target.closest('input, select, textarea, button')
        ) {
            return;
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            beginTransition(currentIndex + 1);
        }

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            beginTransition(currentIndex - 1);
        }
    };

    const handleTouchStart = (event) => {
        if (event.touches.length !== 1) {
            return;
        }

        touchStart.current = {
            x: event.touches[0].clientX,
            y: event.touches[0].clientY,
        };
    };

    const handleTouchEnd = (event) => {
        if (!touchStart.current || event.changedTouches.length !== 1) {
            touchStart.current = null;
            return;
        }

        const deltaX = event.changedTouches[0].clientX - touchStart.current.x;
        const deltaY = event.changedTouches[0].clientY - touchStart.current.y;
        touchStart.current = null;

        if (
            Math.abs(deltaX) < SWIPE_THRESHOLD ||
            Math.abs(deltaX) <= Math.abs(deltaY)
        ) {
            return;
        }

        beginTransition(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
    };

    const queueIndex = displayIndex;
    const progressWidth = `${
        ((displayIndex + 1) / Math.max(count, 1)) * 100
    }%`;

    return (
        <section
            ref={sectionRef}
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label={eyebrow}
            onKeyDown={handleKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{ height: sectionHeight, maxHeight: sectionHeight }}
            className={[
                'relative isolate flex h-[100dvh] max-h-[100dvh] w-full select-none flex-col justify-between overflow-hidden bg-[#0E0C0A] touch-pan-y focus:outline-none',
                className,
            ]
                .join(' ')
                .trim()}
        >
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#0E0C0A]"
            >
                {activeItem && (
                    <img
                        key={`base-${activeItem.id ?? currentIndex}`}
                        src={activeItem.image}
                        alt=""
                        draggable="false"
                        className="absolute inset-0 h-full w-full object-cover opacity-100 brightness-100"
                    />
                )}

                {transition && (
                    <img
                        key={`incoming-${transition.item.id ?? transition.targetIndex}`}
                        src={transition.item.image}
                        alt=""
                        draggable="false"
                        className="gallery-bg-enter absolute inset-0 h-full w-full object-cover opacity-100 brightness-100"
                    />
                )}
            </div>

            <div className="relative z-20 flex items-start justify-between gap-4 px-5 pt-6 sm:px-8 lg:px-14">
                <div className="max-w-xs">
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.34em] text-[#F1D9A4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                        {eyebrow}
                    </p>
                    <p className="mt-2 font-condensed text-sm font-semibold uppercase tracking-[0.22em] text-[#FFF8EA]/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                        {padNumber(currentIndex + 1)}
                        <span className="mx-1 text-[#FFF8EA]/45">/</span>
                        {padNumber(Math.max(count, 1))}
                    </p>
                </div>
            </div>

            {activeItem ? (
                <div className="relative z-20 min-h-0 flex-1 overflow-hidden">
                    <div
                        className={[
                            'absolute inset-x-5 top-0 bottom-40 flex flex-col justify-center sm:inset-x-8 sm:bottom-48 lg:inset-x-14 lg:bottom-28',
                            isAnimating ? 'pointer-events-none' : '',
                        ]
                            .join(' ')
                            .trim()}
                    >
                        {!isAnimating && (
                            <div key={activeItem.id ?? currentIndex} className="max-w-xl">
                                <div
                                    className="gallery-rise flex flex-wrap items-center gap-3"
                                    style={{ animationDelay: '0ms' }}
                                >
                                    <span className="h-px w-10 bg-gradient-to-r from-[#F6E3B4] to-transparent" />
                                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.26em] text-[#F6E3B4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                                        {activeItem.category}
                                        <span className="mx-1.5 text-[#F6E3B4]/60">/</span>
                                        {activeItem.location}
                                    </p>
                                </div>

                                <h1
                                    className="gallery-rise mt-5 line-clamp-2 font-condensed text-[clamp(2.6rem,6.6vw,5.4rem)] font-bold uppercase leading-[0.88] tracking-[0.01em] text-[#FFFDF8] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
                                    style={{ animationDelay: '90ms' }}
                                >
                                    {activeItem.title}
                                </h1>

                                <p
                                    className="gallery-rise mt-5 line-clamp-3 max-w-lg font-sans text-sm leading-7 text-[#F1E8D9] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)] sm:text-[15px]"
                                    style={{ animationDelay: '180ms' }}
                                >
                                    {activeItem.story}
                                </p>

                                <div
                                    className="gallery-rise mt-8 flex flex-wrap items-center gap-3"
                                    style={{ animationDelay: '270ms' }}
                                >
                                    {onPrimaryAction && (
                                        <button
                                            type="button"
                                            onClick={() => onPrimaryAction(activeItem)}
                                            aria-label={primaryActionLabel}
                                            title={primaryActionLabel}
                                            className="group flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[linear-gradient(135deg,#F6E3B4,#C09446)] text-[#24150E] shadow-[0_16px_38px_-14px_rgba(232,200,124,0.85)] transition-transform duration-200 hover:brightness-110 active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fff]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E0C0A]"
                                        >
                                            <Icon
                                                name={primaryIcon}
                                                className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5"
                                            />
                                        </button>
                                    )}

                                    {onDetailAction && (
                                        <button
                                            type="button"
                                            onClick={() => onDetailAction(activeItem)}
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-[#1A140E]/35 px-5 py-3 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFFDF8] backdrop-blur-md transition-all duration-200 hover:border-[#F6E3B4]/80 hover:bg-[#1A140E]/55 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F6E3B4]/80"
                                        >
                                            {detailButtonLabel}
                                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                        </button>
                                    )}

                                    {renderActions?.(activeItem)}
                                </div>
                            </div>
                        )}
                    </div>

                    <div
                        className={[
                            'absolute bottom-3 -mr-16 right-0 z-20 flex items-end sm:bottom-4 sm:-mr-24',
                            isAnimating ? 'pointer-events-none' : '',
                        ]
                            .join(' ')
                            .trim()}
                        style={{ '--gallery-card-width': 'clamp(88px, 23vw, 132px)' }}
                    >
                        {safeItems.map((item, itemIndex) => {
                            const position =
                                ((itemIndex - queueIndex + count) % count) - 1;
                            const visibleLimit = Math.min(
                                VISIBLE_CARD_COUNT,
                                count - 1,
                            );

                            if (position < 0 || position >= visibleLimit) {
                                return null;
                            }

                            return (
                                <button
                                    key={item.id ?? itemIndex}
                                    type="button"
                                    onClick={() => beginTransition(itemIndex)}
                                    aria-label={`Tampilkan ${item.title}`}
                                    className="group absolute bottom-0 block cursor-pointer overflow-hidden rounded-[16px] border border-white/20 text-left shadow-[0_22px_60px_-22px_rgba(0,0,0,0.9)] transition-transform duration-500 ease-out hover:border-[#F6E3B4]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F6E3B4]/80"
                                    style={{
                                        right: 0,
                                        width: 'var(--gallery-card-width)',
                                        zIndex: 20 - position,
                                        transform: `translateX(calc(-1 * ${position} * (var(--gallery-card-width) + 1rem)))`,
                                    }}
                                >
                                    <span className="gallery-card-enter block overflow-hidden rounded-[16px]">
                                        <img
                                            src={item.image}
                                            alt=""
                                            draggable="false"
                                            className="h-[clamp(132px,20vh,196px)] w-full object-cover brightness-100 transition-transform duration-700 group-hover:scale-105 sm:h-[clamp(190px,27vh,268px)]"
                                        />
                                        <span className="absolute inset-0 bg-gradient-to-t from-[#120E09]/85 via-[#120E09]/20 to-transparent" />
                                        <span className="absolute inset-x-0 bottom-0 block p-3 sm:p-4">
                                            <span className="block h-px w-7 bg-[#F6E3B4]" />
                                            <span className="mt-2 line-clamp-1 block font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-[#F6E3B4]">
                                                {item.category}
                                            </span>
                                            <span className="mt-1 line-clamp-2 block font-condensed text-base font-semibold uppercase leading-[1.05] text-[#FFFDF8] sm:text-lg">
                                                {item.title}
                                            </span>
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div className="relative z-20 flex min-h-0 flex-1 items-center justify-center px-5">
                    {emptyState ?? (
                        <div className="max-w-md rounded-3xl border border-white/20 bg-black/30 px-8 py-12 text-center backdrop-blur-md">
                            <Icon name="eye" className="mx-auto h-8 w-8 text-[#F1D9A4]" />
                            <p className="mt-4 font-condensed text-3xl font-semibold uppercase text-[#FFFDF8]">
                                Belum ada momen
                            </p>
                            <p className="mt-2 font-sans text-sm leading-6 text-[#F1E8D9]">
                                Dokumentasi galeri akan tampil di sini setelah foto
                                pertama ditambahkan.
                            </p>
                        </div>
                    )}
                </div>
            )}

            <div className="relative z-20 flex items-center justify-between gap-4 px-5 pb-5 pt-2 sm:px-8 lg:px-14">
                <p className="hidden font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-[#F1E8D9] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)] sm:block">
                    Geser atau gunakan panah
                </p>

                <div className="ml-auto flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => beginTransition(currentIndex - 1)}
                            disabled={isAnimating}
                            aria-label="Momen sebelumnya"
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-[#1A140E]/25 text-[#FFFDF8] backdrop-blur-md transition-all duration-200 hover:border-[#F6E3B4]/85 hover:bg-[#F6E3B4]/20 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F6E3B4]/80"
                        >
                            <Icon name="arrow-left" className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => beginTransition(currentIndex + 1)}
                            disabled={isAnimating}
                            aria-label="Momen berikutnya"
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-[#1A140E]/25 text-[#FFFDF8] backdrop-blur-md transition-all duration-200 hover:border-[#F6E3B4]/85 hover:bg-[#F6E3B4]/20 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F6E3B4]/80"
                        >
                            <Icon name="arrow-right" className="h-4 w-4" />
                        </button>
                    </div>

                    <div className="hidden h-[2px] w-24 overflow-hidden rounded-full bg-[#1A140E]/35 shadow-[0_1px_4px_rgba(0,0,0,0.45)] backdrop-blur-sm sm:block">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-[#C09446] to-[#F6E3B4] transition-[width] duration-500 ease-out"
                            style={{ width: progressWidth }}
                        />
                    </div>

                    <div className="flex items-end gap-1.5">
                        <div className="relative h-7 w-7 overflow-hidden text-center">
                            <div
                                className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                                style={{
                                    transform: `translateY(-${displayIndex * 1.75}rem)`,
                                }}
                            >
                                {safeItems.map((item, itemIndex) => (
                                    <span
                                        key={item.id ?? itemIndex}
                                        className="flex h-7 shrink-0 items-center justify-center font-condensed text-2xl font-semibold leading-none text-[#F6E3B4]"
                                    >
                                        {padNumber(itemIndex + 1)}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <span className="pb-0.5 font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-[#F1E8D9] drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                            / {padNumber(Math.max(count, 1))}
                        </span>
                    </div>
                </div>
            </div>

            {activeItem && (
                <span
                    id={`gallery-${activeItem.id}`}
                    className="sr-only"
                    aria-hidden="true"
                />
            )}
        </section>
    );
}
