import Icon from '../Atoms/Icon';
import OrnateGoldFrame from './OrnateGoldFrame';

const DETAIL_BUTTON_CLASSES =
    'inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#B88A3D]/55 px-5 py-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#EBD5A5] transition-all duration-200 hover:border-[#E8C87C]/85 hover:bg-[#E8C87C]/10 hover:text-[#F8EAC8] active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C87C]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#181C18]';

function MetaItem({ icon, children }) {
    return (
        <span className="inline-flex items-center gap-2">
            <Icon name={icon} className="h-3.5 w-3.5 shrink-0 text-[#C39A55]" />
            {children}
        </span>
    );
}

export default function SakinahGalleryExhibition({
    items = [],
    eyebrow = 'Galeri Komunitas',
    title = 'Sakinah',
    description = '',
    action = null,
    filterSlot = null,
    stats = [],
    onItemSelect,
    renderItemActions,
    emptyState = null,
    collectionId = 'gallery-collection',
    collectionTitle = 'Koleksi Momen',
}) {
    const openItem = (item) => {
        onItemSelect?.(item);
    };

    return (
        <section className="relative isolate overflow-hidden bg-[#181C18]">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                    background:
                        'radial-gradient(ellipse at 50% -8%, rgba(232, 200, 124, 0.16) 0%, rgba(154, 107, 36, 0.08) 38%, transparent 62%), radial-gradient(ellipse at 12% 38%, rgba(94, 61, 18, 0.22) 0%, transparent 55%), radial-gradient(ellipse at 88% 78%, rgba(29, 26, 21, 0.75) 0%, transparent 62%), linear-gradient(180deg, #181C18 0%, #1D1A15 48%, #14170F 100%)',
                }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-[#B88A3D]/70 to-transparent"
            />

            <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20 lg:pt-24">
                <header className="mx-auto max-w-4xl text-center">
                    <div className="flex items-center justify-center gap-4">
                        <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#B88A3D]/80 sm:w-20" />
                        <Icon name="sparkles" className="h-4 w-4 text-[#C39A55]" />
                        <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#B88A3D]/80 sm:w-20" />
                    </div>

                    <p className="mt-6 font-sans text-[10px] font-semibold uppercase tracking-[0.34em] text-[#C8A25E] sm:text-[11px]">
                        {eyebrow}
                    </p>

                    <h1 className="mt-3 font-display text-6xl font-medium leading-[0.92] tracking-[0.035em] text-[#F6EFE0] drop-shadow-[0_4px_22px_rgba(0,0,0,0.6)] sm:text-7xl lg:text-[6.25rem]">
                        {title}
                    </h1>

                    <p className="mt-5 font-display text-xl italic leading-snug text-[#D8B978] sm:text-2xl">
                        Ruang tenang untuk mengenang kebersamaan.
                    </p>

                    {description && (
                        <p className="mx-auto mt-5 max-w-2xl font-sans text-sm leading-7 text-[#C9BFAD] sm:text-[15px]">
                            {description}
                        </p>
                    )}

                    {action && (
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                            {action}
                        </div>
                    )}

                    {stats.length > 0 && (
                        <div className="mt-7 flex flex-wrap justify-center gap-3">
                            {stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="flex items-center gap-2 rounded-full border border-[#B88A3D]/30 bg-[#E8C87C]/5 px-4 py-2 backdrop-blur-sm"
                                >
                                    <span className="font-display text-lg leading-none text-[#F0D79A]">
                                        {stat.value}
                                    </span>
                                    <span className="font-sans text-[9px] font-medium uppercase tracking-[0.16em] text-[#A99576]">
                                        {stat.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </header>

                {filterSlot && (
                    <div className="mx-auto mt-12 max-w-5xl border-y border-[#B88A3D]/20 py-5">
                        {filterSlot}
                    </div>
                )}

                <section id={collectionId} className="mt-14 scroll-mt-28 scroll-smooth sm:mt-16">
                    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B88A3D]/20 pb-5">
                        <div>
                            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-[#C8A25E]">
                                Pameran kecil
                            </p>
                            <h2 className="mt-2 font-display text-3xl font-medium leading-tight text-[#F5EFE2] sm:text-4xl">
                                {collectionTitle}
                            </h2>
                        </div>
                        <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#A99576]">
                            {items.length} karya
                        </p>
                    </div>

                    {items.length > 0 ? (
                        <div className="mt-14 space-y-20 sm:mt-16 sm:space-y-24 lg:space-y-28">
                            {items.map((item, index) => {
                                const isReversed = index % 2 === 1;

                                return (
                                    <article
                                        key={item.id ?? `gallery-item-${index}`}
                                        id={`gallery-${item.id ?? index}`}
                                        className="grid scroll-mt-28 items-center gap-10 md:grid-cols-2 md:gap-14 lg:gap-20"
                                    >
                                        <div
                                            className={[
                                                'order-2 flex w-full justify-center',
                                                isReversed
                                                    ? 'md:order-1 md:justify-self-start'
                                                    : 'md:order-2 md:justify-self-end',
                                            ].join(' ')}
                                        >
                                            <button
                                                type="button"
                                                onClick={() => openItem(item)}
                                                aria-label={`Lihat detail ${item.title}`}
                                                className="group/frame w-full max-w-[29rem] cursor-pointer rounded-[18px] text-left transition-transform duration-700 ease-out hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C87C]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#181C18] sm:max-w-[31rem]"
                                            >
                                                <OrnateGoldFrame
                                                    src={item.image}
                                                    alt={item.title}
                                                    imageClassName="group-hover/frame:scale-[1.045]"
                                                />
                                            </button>
                                        </div>

                                        <div
                                            className={[
                                                'order-1 w-full max-w-xl',
                                                isReversed ? 'md:order-2 md:ml-auto' : 'md:order-1',
                                            ].join(' ')}
                                        >
                                            <div className="flex items-center gap-4">
                                                <span className="font-display text-5xl leading-none text-[#B88A3D]/50">
                                                    {String(index + 1).padStart(2, '0')}
                                                </span>
                                                <span className="h-px flex-1 bg-gradient-to-r from-[#B88A3D]/45 to-transparent" />
                                                <span className="rounded-full border border-[#B88A3D]/40 bg-[#E8C87C]/5 px-3 py-1 font-sans text-[9px] font-medium uppercase tracking-[0.18em] text-[#D9BD86]">
                                                    {item.category}
                                                </span>
                                            </div>

                                            <h3 className="mt-5 font-display text-3xl font-medium leading-[1.1] text-[#F5EFE2] sm:text-4xl lg:text-[2.65rem]">
                                                {item.title}
                                            </h3>

                                            <p className="mt-4 line-clamp-3 font-sans text-sm leading-7 text-[#C9BFAD]">
                                                {item.story}
                                            </p>

                                            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-sans text-[11px] text-[#B9A98D]">
                                                <MetaItem icon="calendar">{item.dateLabel}</MetaItem>
                                                <MetaItem icon="map-pin">{item.location}</MetaItem>
                                            </div>

                                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => openItem(item)}
                                                    className={DETAIL_BUTTON_CLASSES}
                                                >
                                                    Lihat Detail
                                                    <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                                </button>

                                                {renderItemActions && (
                                                    <div className="flex flex-wrap gap-2">
                                                        {renderItemActions(item.raw ?? item)}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-12">
                            {emptyState ?? (
                                <div className="rounded-2xl border border-dashed border-[#B88A3D]/30 bg-[#1D1A15]/70 px-8 py-16 text-center">
                                    <Icon name="eye" className="mx-auto h-8 w-8 text-[#B88A3D]" />
                                    <p className="mt-4 font-display text-2xl font-medium text-[#F5EFE2]">
                                        Belum ada momen di kategori ini.
                                    </p>
                                    <p className="mx-auto mt-2 max-w-md font-sans text-sm leading-6 text-[#B9A98D]">
                                        Pilih kategori lain untuk menjelajahi dokumentasi komunitas
                                        Sakinah Jambi.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </section>
    );
}
