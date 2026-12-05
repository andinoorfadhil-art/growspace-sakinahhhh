import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Badge from '../Atoms/Badge';
import Icon from '../Atoms/Icon';

const CARD_CLASSES =
    'relative h-[440px] w-[300px] shrink-0 snap-center overflow-hidden rounded-3xl border border-white/40 bg-[#38271F] ring-1 ring-white/45 shadow-[0_0_18px_rgba(255,255,255,0.22)] sm:h-[510px] sm:w-[360px] lg:h-[560px] lg:w-[400px]';

const NAV_BUTTON_CLASSES =
    'inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D5C2AA]/70 bg-[#FAF7F2]/92 text-[#38271F] transition-all duration-200 hover:border-[#F2D492] hover:bg-[#F2D492] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D492] disabled:cursor-not-allowed disabled:opacity-40';

function clamp(value, min, max) {
    return Math.max(min, Math.min(value, max));
}

export default function GalleryShowcaseCarousel({
    items = [],
    onItemSelect,
    renderItemActions,
    emptyState = null,
    collectionId = 'gallery-collection',
    ariaLabel = 'Galeri foto GrowSpace',
    className = 'scroll-mt-24',
}) {
    const scrollerRef = useRef(null);
    const cardRefs = useRef([]);
    const stepRef = useRef(1);
    const dragState = useRef(null);
    const suppressClick = useRef(false);
    const frameRef = useRef(0);

    const [activeIndex, setActiveIndex] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const updateDepth = useCallback(() => {
        const scroller = scrollerRef.current;

        if (!scroller) {
            return;
        }

        const scrollerRect = scroller.getBoundingClientRect();
        const center = scrollerRect.left + scrollerRect.width / 2;

        cardRefs.current.forEach((card) => {
            if (!card) {
                return;
            }

            const rect = card.getBoundingClientRect();
            const relative = (rect.left + rect.width / 2 - center) / (rect.width || 1);
            const distance = clamp(relative, -1.6, 1.6);
            const magnitude = Math.min(Math.abs(distance), 1.5);
            const scale = 1 - magnitude * 0.075;
            const rotate = distance * -2.5;
            const lift = magnitude * 10;

            card.style.transform = `perspective(1100px) rotateY(${rotate}deg) translateY(${lift}px) scale(${scale})`;
            card.style.opacity = String(1 - magnitude * 0.16);
            card.style.zIndex = String(10 - Math.round(magnitude * 10));
        });
    }, []);

    const scheduleDepth = useCallback(() => {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = window.requestAnimationFrame(updateDepth);
    }, [updateDepth]);

    const goTo = useCallback(
        (index, behavior = 'smooth') => {
            const scroller = scrollerRef.current;

            if (!scroller || items.length === 0) {
                return;
            }

            const next = clamp(index, 0, items.length - 1);
            setActiveIndex(next);
            scroller.scrollTo({
                left: next * stepRef.current,
                behavior,
            });
        },
        [items.length],
    );

    useLayoutEffect(() => {
        const scroller = scrollerRef.current;

        setActiveIndex(0);

        if (!scroller) {
            return undefined;
        }

        const measure = () => {
            const card = cardRefs.current[0];

            if (!card) {
                return;
            }

            const cardWidth = card.getBoundingClientRect().width;
            const styles = window.getComputedStyle(scroller);
            const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
            const sidePadding = Math.max(16, (scroller.clientWidth - cardWidth) / 2);

            stepRef.current = cardWidth + gap;
            scroller.style.setProperty('--gallery-pad', `${sidePadding}px`);
            scroller.style.scrollBehavior = 'auto';
            scroller.scrollLeft = 0;
            scroller.style.scrollBehavior = '';
            cardRefs.current.length = items.length;
            scheduleDepth();
        };

        measure();

        const observer =
            typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;

        if (observer) {
            observer.observe(scroller);
        } else {
            window.addEventListener('resize', measure);
        }

        return () => {
            observer?.disconnect();

            if (!observer) {
                window.removeEventListener('resize', measure);
            }
        };
    }, [items.length, scheduleDepth]);

    useEffect(() => () => window.cancelAnimationFrame(frameRef.current), []);

    const handleScroll = () => {
        const scroller = scrollerRef.current;

        if (!scroller || !stepRef.current) {
            return;
        }

        const next = clamp(Math.round(scroller.scrollLeft / stepRef.current), 0, items.length - 1);

        setActiveIndex((current) => (current === next ? current : next));
        scheduleDepth();
    };

    const handlePointerDown = (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) {
            return;
        }

        const scroller = scrollerRef.current;

        if (!scroller) {
            return;
        }

        dragState.current = {
            x: event.clientX,
            scrollLeft: scroller.scrollLeft,
            moved: false,
        };
        suppressClick.current = false;
        scroller.style.scrollBehavior = 'auto';
        event.currentTarget.setPointerCapture(event.pointerId);
        setIsDragging(true);
    };

    const handlePointerMove = (event) => {
        const state = dragState.current;
        const scroller = scrollerRef.current;

        if (!state || !scroller) {
            return;
        }

        const delta = event.clientX - state.x;

        if (Math.abs(delta) > 6) {
            state.moved = true;
            suppressClick.current = true;
        }

        scroller.scrollLeft = state.scrollLeft - delta;
    };

    const handlePointerEnd = (event) => {
        const state = dragState.current;
        const scroller = scrollerRef.current;

        if (!state || !scroller) {
            return;
        }

        dragState.current = null;
        setIsDragging(false);
        scroller.style.scrollBehavior = '';

        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        goTo(Math.round(scroller.scrollLeft / stepRef.current));
    };

    const handleCardClick = (item) => {
        if (suppressClick.current) {
            suppressClick.current = false;

            return;
        }

        onItemSelect?.(item);
    };

    const handleCardKeyDown = (event, item) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleCardClick(item);
        }
    };

    return (
        <section id={collectionId ?? undefined} className={className}>
            {items.length > 0 ? (
                <>
                    <div
                        ref={scrollerRef}
                        onScroll={handleScroll}
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerEnd}
                        onPointerCancel={handlePointerEnd}
                        onKeyDown={(event) => {
                            if (event.key === 'ArrowLeft') {
                                event.preventDefault();
                                goTo(activeIndex - 1);
                            }

                            if (event.key === 'ArrowRight') {
                                event.preventDefault();
                                goTo(activeIndex + 1);
                            }
                        }}
                        tabIndex={0}
                        role="group"
                        aria-label={ariaLabel}
                        className={[
                            'flex snap-x snap-mandatory scroll-smooth gap-5 overflow-x-auto px-[var(--gallery-pad,1rem)] py-6',
                            'select-none outline-none focus-visible:ring-2 focus-visible:ring-[#F2D492]',
                            '[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
                            isDragging ? 'cursor-grabbing' : 'cursor-grab',
                        ].join(' ')}
                        style={{ touchAction: 'pan-y' }}
                    >
                        {items.map((item, index) => (
                            <article
                                key={item.id}
                                ref={(node) => {
                                    cardRefs.current[index] = node;
                                }}
                                role="button"
                                tabIndex={0}
                                aria-label={`Lihat ${item.title}`}
                                onClick={() => handleCardClick(item)}
                                onKeyDown={(event) => handleCardKeyDown(event, item)}
                                className={[
                                    CARD_CLASSES,
                                    isDragging
                                        ? 'transition-none'
                                        : 'transition-all duration-500 ease-out',
                                    index === activeIndex
                                        ? 'ring-2 ring-[#F2D492] shadow-[0_0_28px_rgba(242,215,146,0.35)]'
                                        : '',
                                ].join(' ')}
                            >
                                {item.image && (
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                        draggable={false}
                                        loading={index < 3 ? 'eager' : 'lazy'}
                                        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                                    />
                                )}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#261710]/92 via-[#261710]/20 to-transparent" />

                                <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
                                    <Badge variant="sand">{item.category}</Badge>
                                    {item.badge && (
                                        <Badge variant={item.isPublished ? 'success' : 'warning'}>
                                            {item.badge}
                                        </Badge>
                                    )}
                                </div>

                                <div className="absolute inset-x-0 bottom-0 space-y-2 p-5 sm:p-6">
                                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#F2D492]">
                                        {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                                    </p>
                                    <h2 className="font-display text-2xl font-semibold leading-tight text-[#FAF7F2] sm:text-3xl lg:text-4xl">
                                        {item.title}
                                    </h2>
                                    <p className="font-sans text-sm text-[#F3E2BE]">
                                        {item.dateLabel} · {item.location}
                                    </p>
                                    <p className="line-clamp-2 font-sans text-sm leading-relaxed text-[#EADCC8]">
                                        {item.story}
                                    </p>

                                    {renderItemActions && (
                                        <div
                                            className="flex flex-wrap gap-2 pt-1"
                                            onClick={(event) => event.stopPropagation()}
                                        >
                                            {renderItemActions(item.raw ?? item)}
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-4 pb-4 lg:mt-10">
                        <button
                            type="button"
                            aria-label="Foto sebelumnya"
                            onClick={() => goTo(activeIndex - 1)}
                            disabled={activeIndex === 0}
                            className={NAV_BUTTON_CLASSES}
                        >
                            <Icon name="arrow-left" className="h-4 w-4" />
                        </button>

                        <div className="flex max-w-full flex-1 items-center justify-center gap-2 overflow-x-auto px-2 py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {items.map((item, index) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-label={`Pilih foto ${index + 1}: ${item.title}`}
                                    aria-pressed={index === activeIndex}
                                    onClick={() => goTo(index)}
                                    className={[
                                        'relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-white/40 ring-1 ring-white/35',
                                        'transition-all duration-500 ease-out active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D492]',
                                        index === activeIndex
                                            ? 'scale-110 ring-2 ring-[#F2D492] shadow-[0_0_16px_rgba(242,215,146,0.45)]'
                                            : 'opacity-70 hover:opacity-100',
                                    ].join(' ')}
                                >
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.title}
                                            draggable={false}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex h-full w-full items-center justify-center bg-[#7C5C43] font-display text-sm text-[#FAF7F2]">
                                            {index + 1}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            aria-label="Foto berikutnya"
                            onClick={() => goTo(activeIndex + 1)}
                            disabled={activeIndex === items.length - 1}
                            className={NAV_BUTTON_CLASSES}
                        >
                            <Icon name="arrow-right" className="h-4 w-4" />
                        </button>
                    </div>
                </>
            ) : (
                emptyState ?? (
                    <div className="rounded-[24px] border border-dashed border-[#D5C2AA] bg-[#FAF7F2]/92 p-12 text-center">
                        <Icon name="eye" className="mx-auto h-8 w-8 text-[#A18A79]" />
                        <p className="mt-3 font-display text-xl font-semibold text-[#38271F]">
                            Belum ada momen di kategori ini.
                        </p>
                        <p className="mt-2 font-sans text-sm text-[#604536]">
                            Coba pilih kategori lain untuk melihat dokumentasi komunitas.
                        </p>
                    </div>
                )
            )}
        </section>
    );
}
