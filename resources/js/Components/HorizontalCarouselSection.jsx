import { Children, useCallback, useEffect, useRef, useState } from 'react';

const ARROW_CLASSES =
    'flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C8A86B]/60 bg-[#24150E]/80 text-[#FAF7F2] shadow-md transition-all active:scale-95 hover:bg-[#38271F] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A86B]/70';

const ITEM_CLASSES =
    'h-full w-[315px] shrink-0 snap-start sm:w-[335px] lg:w-[345px]';

export default function HorizontalCarouselSection({
    id = null,
    eyebrow,
    title,
    subtitle,
    className = '',
    children,
}) {
    const scrollRef = useRef(null);
    const dragState = useRef({ active: false, startX: 0, startScrollLeft: 0 });
    const hasDraggedRef = useRef(false);
    const dragResetTimerRef = useRef(0);
    const dragFrameRef = useRef(0);
    const pendingScrollRef = useRef(0);
    const wheelFrameRef = useRef(0);
    const wheelTargetRef = useRef(0);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateArrows = useCallback(() => {
        const element = scrollRef.current;

        if (! element) {
            return;
        }

        setCanScrollLeft(element.scrollLeft > 1);
        setCanScrollRight(element.scrollLeft + element.clientWidth < element.scrollWidth - 1);
    }, []);

    const flushDragScroll = useCallback(() => {
        dragFrameRef.current = 0;

        if (scrollRef.current) {
            scrollRef.current.scrollLeft = pendingScrollRef.current;
        }
    }, []);

    const cancelWheelAnimation = useCallback(() => {
        if (wheelFrameRef.current) {
            window.cancelAnimationFrame(wheelFrameRef.current);
            wheelFrameRef.current = 0;
        }
    }, []);

    useEffect(() => {
        updateArrows();

        const element = scrollRef.current;

        if (! element) {
            return undefined;
        }

        const animateWheel = () => {
            const current = scrollRef.current;

            if (! current) {
                wheelFrameRef.current = 0;
                return;
            }

            const distance = wheelTargetRef.current - current.scrollLeft;

            if (Math.abs(distance) < 0.5) {
                current.scrollLeft = wheelTargetRef.current;
                current.style.scrollBehavior = '';
                current.style.scrollSnapType = '';
                wheelFrameRef.current = 0;
                return;
            }

            current.scrollLeft += distance * 0.28;
            wheelFrameRef.current = window.requestAnimationFrame(animateWheel);
        };

        const handleWheel = (event) => {
            if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
                return;
            }

            const maxScroll = element.scrollWidth - element.clientWidth;

            if (maxScroll <= 0) {
                return;
            }

            const atStart = element.scrollLeft <= 0 && event.deltaY < 0;
            const atEnd = element.scrollLeft >= maxScroll - 1 && event.deltaY > 0;

            if (atStart || atEnd) {
                return;
            }

            event.preventDefault();

            const unit =
                event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1;
            const base = wheelFrameRef.current ? wheelTargetRef.current : element.scrollLeft;

            wheelTargetRef.current = Math.min(
                maxScroll,
                Math.max(0, base + event.deltaY * unit),
            );
            element.style.scrollBehavior = 'auto';
            element.style.scrollSnapType = 'none';

            if (! wheelFrameRef.current) {
                wheelFrameRef.current = window.requestAnimationFrame(animateWheel);
            }
        };

        element.addEventListener('scroll', updateArrows, { passive: true });
        element.addEventListener('wheel', handleWheel, { passive: false });
        window.addEventListener('resize', updateArrows);

        return () => {
            element.removeEventListener('scroll', updateArrows);
            element.removeEventListener('wheel', handleWheel);
            window.removeEventListener('resize', updateArrows);
            window.clearTimeout(dragResetTimerRef.current);
            window.cancelAnimationFrame(dragFrameRef.current);
            window.cancelAnimationFrame(wheelFrameRef.current);
        };
    }, [children, updateArrows]);

    const scroll = (direction) => {
        const element = scrollRef.current;

        if (! element) {
            return;
        }

        cancelWheelAnimation();
        element.style.scrollBehavior = '';
        element.style.scrollSnapType = '';

        const card = element.querySelector('[data-carousel-item]');
        const step = card ? card.getBoundingClientRect().width + 20 : element.clientWidth * 0.8;

        element.scrollBy({ left: direction * step, behavior: 'smooth' });
    };

    const handlePointerDown = (event) => {
        if (event.pointerType === 'touch') {
            return;
        }

        const element = scrollRef.current;

        if (! element) {
            return;
        }

        cancelWheelAnimation();
        window.clearTimeout(dragResetTimerRef.current);
        hasDraggedRef.current = false;
        dragState.current = {
            active: true,
            startX: event.clientX,
            startScrollLeft: element.scrollLeft,
        };

        pendingScrollRef.current = element.scrollLeft;
        element.style.scrollBehavior = 'auto';
        element.style.scrollSnapType = 'none';
    };

    const handlePointerMove = (event) => {
        if (! dragState.current.active || ! scrollRef.current) {
            return;
        }

        const delta = event.clientX - dragState.current.startX;

        if (Math.abs(delta) > 8) {
            hasDraggedRef.current = true;
        }

        const maxScroll = scrollRef.current.scrollWidth - scrollRef.current.clientWidth;

        pendingScrollRef.current = Math.min(
            maxScroll,
            Math.max(0, dragState.current.startScrollLeft - delta),
        );

        if (! dragFrameRef.current) {
            dragFrameRef.current = window.requestAnimationFrame(flushDragScroll);
        }
    };

    const handlePointerUp = () => {
        if (! dragState.current.active) {
            return;
        }

        dragState.current.active = false;

        if (hasDraggedRef.current) {
            window.clearTimeout(dragResetTimerRef.current);
            dragResetTimerRef.current = window.setTimeout(() => {
                hasDraggedRef.current = false;
            }, 0);
        }

        if (dragFrameRef.current) {
            window.cancelAnimationFrame(dragFrameRef.current);
            dragFrameRef.current = 0;
        }

        if (scrollRef.current) {
            scrollRef.current.scrollLeft = pendingScrollRef.current;
            scrollRef.current.style.scrollBehavior = '';
            scrollRef.current.style.scrollSnapType = '';
        }
    };

    const handleClickCapture = (event) => {
        if (! hasDraggedRef.current) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        window.clearTimeout(dragResetTimerRef.current);
        hasDraggedRef.current = false;
    };

    return (
        <section
            id={id ?? undefined}
            className={`scroll-mt-28 space-y-4 ${className}`.trim()}
        >
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E6C786]">
                        {eyebrow}
                    </p>
                    <h2 className="font-serif text-2xl font-semibold text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(18,10,6,0.75)] sm:text-3xl">
                        {title}
                    </h2>
                    <p className="max-w-2xl text-sm leading-relaxed text-[#EADCC8] drop-shadow-[0_1px_4px_rgba(18,10,6,0.7)]">
                        {subtitle}
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    <button
                        type="button"
                        aria-label="Geser Kiri"
                        title="Geser Kiri"
                        disabled={! canScrollLeft}
                        onClick={() => scroll(-1)}
                        className={ARROW_CLASSES}
                    >
                        <span aria-hidden="true" className="text-lg leading-none">&lt;</span>
                    </button>
                    <button
                        type="button"
                        aria-label="Geser Kanan"
                        title="Geser Kanan"
                        disabled={! canScrollRight}
                        onClick={() => scroll(1)}
                        className={ARROW_CLASSES}
                    >
                        <span aria-hidden="true" className="text-lg leading-none">&gt;</span>
                    </button>
                </div>
            </header>

            <div className="rounded-2xl border border-[#D5C2AA]/85 bg-[#FAF7F2]/92 p-5 shadow-[0_14px_38px_rgba(22,13,8,0.28)] backdrop-blur-md sm:p-6">
                <div
                    ref={scrollRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onMouseDown={handlePointerDown}
                    onMouseMove={handlePointerMove}
                    onMouseUp={handlePointerUp}
                    onMouseLeave={handlePointerUp}
                    onDragStart={(event) => event.preventDefault()}
                    onClickCapture={handleClickCapture}
                    className="flex flex-nowrap cursor-grab items-stretch gap-5 overflow-x-auto pb-2 snap-x snap-proximity select-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [overscroll-behavior-x:contain] [scrollbar-width:none] [will-change:scroll-position] active:cursor-grabbing"
                >
                    {Children.map(children, (child, index) => (
                        <div key={index} data-carousel-item className={ITEM_CLASSES}>
                            {child}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
