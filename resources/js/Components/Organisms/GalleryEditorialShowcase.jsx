import { useRef } from 'react';
import Badge from '../Atoms/Badge';
import Icon from '../Atoms/Icon';

const PHOTO_CLASSES =
    'relative overflow-hidden rounded-3xl border border-white/40 bg-[#38271F] ring-1 ring-white/45 shadow-[0_0_18px_rgba(255,255,255,0.22)]';

function HeroPhotoStrip({ items, onItemSelect }) {
    const scrollerRef = useRef(null);
    const dragState = useRef(null);
    const suppressClick = useRef(false);

    const slots = items.slice(0, 5);
    const middleIndex = Math.floor(slots.length / 2);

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
        scroller.style.scrollBehavior = '';

        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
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
        <div
            ref={scrollerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={(event) => {
                if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    scrollerRef.current?.scrollBy({ left: -220, behavior: 'smooth' });
                }

                if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    scrollerRef.current?.scrollBy({ left: 220, behavior: 'smooth' });
                }
            }}
            tabIndex={0}
            role="group"
            aria-label="Deretan foto galeri"
            className="flex snap-x snap-mandatory scroll-smooth items-end gap-3 overflow-x-auto pb-3 outline-none focus-visible:ring-2 focus-visible:ring-[#F2D492] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ touchAction: 'pan-y' }}
        >
            {slots.map((item, index) => {
                const isMiddle = index === middleIndex;
                const outer = index === 0 || index === slots.length - 1;

                return (
                    <article
                        key={item.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Lihat ${item.title}`}
                        onClick={() => handleCardClick(item)}
                        onKeyDown={(event) => handleCardKeyDown(event, item)}
                        className={[
                            PHOTO_CLASSES,
                            'group min-w-[170px] flex-1 snap-center cursor-pointer select-none transition-all duration-500 ease-out active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D492] sm:min-w-0',
                            'h-[300px] origin-bottom sm:h-[360px] lg:h-[420px]',
                            isMiddle ? 'z-10 flex-[1.45] translate-y-0 scale-[1.03]' : 'flex-1',
                            !isMiddle && outer ? 'translate-y-4' : !isMiddle ? 'translate-y-2' : '',
                        ].join(' ')}
                    >
                        {item.image ? (
                            <img
                                src={item.image}
                                alt={item.title}
                                draggable={false}
                                className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#B69A60] to-[#38271F]">
                                <Icon name="eye" className="h-6 w-6 text-[#FAF7F2]" />
                            </div>
                        )}

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#261710]/90 via-[#261710]/20 to-transparent" />
                        <div className="pointer-events-none absolute left-3 top-3">
                            <Badge variant="sand">{item.category}</Badge>
                        </div>
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 space-y-1 p-4 sm:p-5">
                            <p className="font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#F2D492]">
                                {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                            </p>
                            <h2 className="line-clamp-2 font-display text-lg font-semibold leading-tight text-[#FAF7F2] sm:text-xl">
                                {item.title}
                            </h2>
                            <p className="line-clamp-1 font-sans text-xs text-[#F3E2BE]">
                                {item.dateLabel} · {item.location}
                            </p>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}

export default function GalleryEditorialShowcase({
    items = [],
    eyebrow = 'DOKUMENTASI KOMUNITAS',
    title = 'Galeri Momen & Kebersamaan',
    description = '',
    action = null,
    filterSlot = null,
    stats = [],
    onItemSelect,
    renderItemActions,
    emptyState = null,
    collectionId = 'gallery-collection',
    collectionTitle = 'Sorotan Momen & Kegiatan',
}) {
    const openItem = (item) => {
        onItemSelect?.(item);
    };

    const handleKeyDown = (event, item) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openItem(item);
        }
    };

    return (
        <div className="relative isolate space-y-8 overflow-hidden rounded-[28px] bg-[#24150E]/35 p-4 shadow-[0_20px_60px_rgba(18,10,6,0.35)] backdrop-blur-md sm:space-y-10 sm:p-8">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 rounded-[28px] bg-[radial-gradient(circle_at_50%_0%,rgba(182,154,96,0.16),transparent_55%),radial-gradient(circle_at_100%_100%,rgba(56,39,31,0.45),transparent_45%),linear-gradient(135deg,rgba(36,21,14,0.55),rgba(56,39,31,0.38)_50%,rgba(36,21,14,0.55))] blur-[3px]"
            />

            <section className="mx-auto max-w-3xl space-y-4 text-center">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E5C687]">
                    {eyebrow}
                </p>
                <h1 className="font-display text-4xl font-semibold leading-[1.05] text-[#FAF7F2] drop-shadow-[0_2px_8px_rgba(18,10,6,0.75)] sm:text-5xl">
                    {title}
                </h1>
                <p className="line-clamp-2 font-sans text-sm leading-relaxed text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.7)]">
                    {description}
                </p>
                {action && <div className="flex flex-wrap items-center justify-center gap-3 pt-1">{action}</div>}
            </section>

            {stats.length > 0 && (
                <div className="flex flex-wrap justify-center gap-3">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="flex items-center gap-2 rounded-full border border-[#D5C2AA]/60 bg-[#FAF7F2]/92 px-4 py-2 shadow-card backdrop-blur-md"
                        >
                            <span className="font-display text-lg leading-none text-[#38271F]">
                                {stat.value}
                            </span>
                            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[#7C5C43]">
                                {stat.label}
                            </span>
                        </div>
                    ))}
                </div>
            )}

            {filterSlot && (
                <div className="rounded-[24px] border border-[#D5C2AA]/80 bg-[#FAF7F2]/94 p-5 shadow-card backdrop-blur-md sm:p-6">
                    {filterSlot}
                </div>
            )}

            {items.length > 0 ? (
                <>
                    <section aria-label="Deretan foto galeri" className="space-y-4">
                        <HeroPhotoStrip items={items} onItemSelect={openItem} />
                    </section>

                    <section id={collectionId} className="scroll-mt-24 space-y-6">
                        <div className="mx-auto max-w-2xl space-y-2 text-center">
                            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E5C687]">
                                Pilihan editorial
                            </p>
                            <h2 className="font-display text-3xl font-semibold leading-tight text-[#FAF7F2] sm:text-4xl">
                                {collectionTitle}
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {items.map((item, index) => (
                                <article
                                    key={item.id}
                                    role="button"
                                    tabIndex={0}
                                    aria-label={`Lihat ${item.title}`}
                                    onClick={() => openItem(item)}
                                    onKeyDown={(event) => handleKeyDown(event, item)}
                                    className="group cursor-pointer overflow-hidden rounded-2xl border border-white/35 bg-[#FAF7F2]/95 text-left shadow-card ring-1 ring-white/30 transition-all duration-500 ease-out hover:-translate-y-1 hover:border-[#F2D492] hover:shadow-[0_18px_45px_rgba(18,10,6,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2D492]"
                                >
                                    <div className="relative aspect-[3/4] overflow-hidden bg-[#D5C2AA]">
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                loading="lazy"
                                                draggable={false}
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#B69A60] to-[#38271F]">
                                                <Icon name="eye" className="h-6 w-6 text-[#FAF7F2]" />
                                            </div>
                                        )}
                                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#261710]/55 to-transparent" />
                                    </div>

                                    <div className="space-y-2 p-4 sm:p-5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="sand">{item.category}</Badge>
                                            {item.badge && (
                                                <Badge variant={item.isPublished ? 'success' : 'warning'}>
                                                    {item.badge}
                                                </Badge>
                                            )}
                                            <span className="font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#A18A79]">
                                                {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                                            </span>
                                        </div>
                                        <h3 className="line-clamp-2 font-display text-xl font-semibold leading-snug text-[#38271F]">
                                            {item.title}
                                        </h3>
                                        <p className="font-sans text-xs text-[#7C5C43]">
                                            {item.dateLabel} · {item.location}
                                        </p>
                                        <p className="line-clamp-2 font-sans text-xs leading-relaxed text-[#604536]">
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
                    </section>
                </>
            ) : (
                <section id={collectionId} className="scroll-mt-24">
                    {emptyState ?? (
                        <div className="rounded-[24px] border border-dashed border-[#D5C2AA] bg-[#FAF7F2]/92 p-12 text-center">
                            <Icon name="eye" className="mx-auto h-8 w-8 text-[#A18A79]" />
                            <p className="mt-3 font-display text-xl font-semibold text-[#38271F]">
                                Belum ada momen di kategori ini.
                            </p>
                            <p className="mt-2 font-sans text-sm text-[#604536]">
                                Coba pilih kategori lain untuk melihat dokumentasi komunitas.
                            </p>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}
