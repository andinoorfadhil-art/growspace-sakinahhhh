import { Link, router, usePage } from '@inertiajs/react';
import { useMemo } from 'react';
import Badge from '../../Components/Atoms/Badge';
import Icon from '../../Components/Atoms/Icon';
import HorizontalCarouselSection from '../../Components/HorizontalCarouselSection';
import GalleryShowcaseCarousel from '../../Components/Organisms/GalleryShowcaseCarousel';
import { formatDate, presentGallery } from '../../Data/presenters';
import { DEFAULT_HERO_CAPTION, heroImageUrl } from '../../Data/heroImage';
import AdminLayout from '../../Layouts/AdminLayout';

const EVENT_STATUS_LABELS = {
    upcoming: 'Terjadwal',
    completed: 'Selesai',
    draft: 'Draf',
};

const EVENT_STATUS_VARIANTS = {
    upcoming: 'success',
    completed: 'gold',
    draft: 'warning',
};

const CARD_CLASSES =
    'group flex h-[280px] w-[315px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#D5C2AA] bg-[#FAF7F2] p-5 transition-all hover:border-[#C8A86B] hover:shadow-md sm:h-[290px] sm:w-[335px] sm:p-6 lg:w-[345px]';

const CARD_FOOTER_CLASSES =
    'mt-auto flex items-center justify-between border-t border-[#D5C2AA]/60 pt-3';

const DETAIL_LINK_CLASSES =
    'inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#604536] transition-colors group-hover:text-[#21130C]';

const eventHref = (event) =>
    event?.id ? `/admin/events/${event.id}` : '/admin/events';

const articleHref = (article) =>
    article?.id ? `/admin/articles/${article.id}` : '/admin/articles';

const galleryHref = (gallery) =>
    gallery?.id ? `/galeri#gallery-${gallery.id}` : '/galeri';

function EmptyState({ children, minHeightClass = 'min-h-[290px]' }) {
    return (
        <div className={`flex h-full ${minHeightClass} items-center justify-center rounded-2xl border border-dashed border-[#D5C2AA] bg-ivory-light/60 px-6 py-10 text-center text-sm text-mocha`}>
            {children}
        </div>
    );
}

export default function Dashboard({
    latestEvents = [],
    latestArticles = [],
    latestGalleries = [],
}) {
    const page = usePage();
    const userName = page.props.auth?.user?.name ?? 'Panitia';
    const settings = page.props.settings ?? {};
    const heroImage = heroImageUrl(settings.hero_image, settings.hero_image_version);
    const heroCaption = settings.hero_image_caption || DEFAULT_HERO_CAPTION;

    const galleryItems = useMemo(
        () =>
            latestGalleries.map((gallery) =>
                presentGallery({
                    ...gallery,
                    badge: gallery.is_published ? 'Tayang' : 'Tersembunyi',
                }),
            ),
        [latestGalleries],
    );

    return (
        <AdminLayout
            title="Beranda Panitia | GrowSpace"
            activePath="/admin/dashboard"
            fluid
            className="bg-[#1E1610]"
        >
            {/* Section 1 — Hero */}
            <section className="relative isolate flex min-h-screen w-full flex-col justify-center bg-[url('/images/bubbbb.jpeg')] bg-cover bg-center bg-no-repeat py-20">
                <div
                    className="pointer-events-none absolute inset-0 bg-[#1E1610]/55"
                    aria-hidden="true"
                />
                <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                        <div className="space-y-4 drop-shadow-[0_2px_14px_rgba(12,6,3,0.85)] lg:col-span-7">
                            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#F2D492] sm:text-xs">
                                ✦ BERANDA PANITIA • GROWSPACE SAKINAH JAMBI
                            </p>
                            <h1 className="font-display text-3xl font-semibold leading-tight text-[#FFFBF4] sm:text-4xl lg:text-[42px]">
                                Assalamu'alaikum,{' '}
                                <em className="italic text-[#F2D492]">{userName}</em>.
                            </h1>
                            <p className="font-sans text-sm leading-relaxed text-[#F5EDE0]/95 sm:text-[15px]">
                                GrowSpace Sakinah Jambi adalah wadah bertumbuh bagi muslimah dan keluarga
                                melalui kajian ilmu yang menenangkan, dokumentasi kebersamaan, dan literasi
                                yang memberi ruang untuk saling belajar. Dari sini, Panitia dapat menjaga
                                ritme kegiatan, merawat cerita komunitas, dan memastikan setiap momen
                                tetap tersampaikan dengan indah.
                            </p>
                        </div>

                        <figure className="lg:col-span-5">
                            <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30">
                                <img
                                    src={heroImage}
                                    alt="Foto hero Beranda"
                                    className="aspect-[4/3] w-full object-cover"
                                    loading="lazy"
                                />
                            </div>
                            <figcaption className="mt-2 text-xs text-[#E5D3B3]/75">
                                {heroCaption}
                            </figcaption>
                        </figure>
                    </div>
                </div>
            </section>

            {/* Section 2 — Kegiatan */}
            <section
                className="relative isolate flex min-h-screen w-full flex-col justify-center bg-cover bg-center bg-no-repeat py-20"
                style={{ backgroundImage: "url('/images/angsa.jpg')" }}
            >
                <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
                    <HorizontalCarouselSection
                        id="section-kegiatan"
                        eyebrow="01 / Kegiatan"
                        title="Kegiatan & Kajian"
                        subtitle="Geser untuk menjelajahi kegiatan terbaru dari agenda komunitas."
                    >
                        {latestEvents.length === 0 ? (
                            <EmptyState>Belum ada kegiatan yang tercatat.</EmptyState>
                        ) : (
                            latestEvents.map((event) => (
                                <article key={event.id} className={CARD_CLASSES}>
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="sand">{event.category ?? 'Kajian'}</Badge>
                                            <Badge
                                                variant={
                                                    EVENT_STATUS_VARIANTS[event.status] ?? 'warning'
                                                }
                                            >
                                                {EVENT_STATUS_LABELS[event.status] ?? event.status ?? 'Draf'}
                                            </Badge>
                                        </div>

                                        <h3 className="line-clamp-2 font-serif text-xl font-semibold leading-snug text-espresso">
                                            {event.title}
                                        </h3>

                                        <div className="flex items-center gap-1.5 text-xs text-mocha">
                                            <Icon
                                                name="map-pin"
                                                className="h-3.5 w-3.5 shrink-0 text-[#9A7637]"
                                            />
                                            <span className="line-clamp-1">
                                                {event.location ?? 'Jambi'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className={CARD_FOOTER_CLASSES}>
                                        <span className="inline-flex items-center gap-1.5 text-xs text-taupe">
                                            <Icon
                                                name="calendar"
                                                className="h-3.5 w-3.5 shrink-0 text-[#9A7637]"
                                            />
                                            {formatDate(event.event_date)}
                                        </span>
                                        <Link href={eventHref(event)} className={DETAIL_LINK_CLASSES}>
                                            Detail
                                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </article>
                            ))
                        )}
                    </HorizontalCarouselSection>
                </div>
            </section>

            {/* Section 3 — Pustaka */}
            <section
                className="relative isolate flex min-h-screen w-full flex-col justify-center bg-cover bg-center bg-no-repeat py-20"
                style={{ backgroundImage: "url('/images/bunga.jpeg')" }}
            >
                <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
                    <HorizontalCarouselSection
                        id="section-pustaka"
                        eyebrow="02 / Pustaka"
                        title="Pustaka & Cerita Ilmu"
                        subtitle="Geser untuk membaca cuplikan tulisan terbaru komunitas."
                    >
                        {latestArticles.length === 0 ? (
                            <EmptyState>Belum ada artikel yang ditulis.</EmptyState>
                        ) : (
                            latestArticles.map((article) => (
                                <article key={article.id} className={CARD_CLASSES}>
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="sand">{article.category ?? 'Literasi'}</Badge>
                                            <Badge
                                                variant={
                                                    article.status === 'published' ? 'success' : 'warning'
                                                }
                                            >
                                                {article.status === 'published' ? 'Terbit' : 'Draft'}
                                            </Badge>
                                        </div>

                                        <h3 className="line-clamp-2 font-serif text-xl font-semibold leading-snug text-espresso">
                                            {article.title}
                                        </h3>
                                        <p className="line-clamp-3 text-[15px] leading-relaxed text-mocha">
                                            {article.summary ?? 'Belum ada cuplikan artikel.'}
                                        </p>
                                    </div>

                                    <div className={CARD_FOOTER_CLASSES}>
                                        <span className="inline-flex items-center gap-1.5 text-xs text-taupe">
                                            <Icon
                                                name="file-text"
                                                className="h-3.5 w-3.5 shrink-0 text-[#9A7637]"
                                            />
                                            {formatDate(article.published_at ?? article.created_at)}
                                        </span>
                                        <Link
                                            href={articleHref(article)}
                                            className={DETAIL_LINK_CLASSES}
                                        >
                                            Detail
                                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </article>
                            ))
                        )}
                    </HorizontalCarouselSection>
                </div>
            </section>

            {/* Section 4 — Galeri */}
            <section
                id="section-galeri"
                className="flex min-h-screen h-auto w-full scroll-mt-24 flex-col justify-center bg-[#EDE0CC] py-16 lg:py-20"
            >
                <div className="mx-auto w-full max-w-6xl px-6">
                    <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="max-w-2xl space-y-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6A32]">
                                03 / Galeri
                            </p>
                            <h2 className="font-serif text-3xl font-semibold text-[#38271F] sm:text-4xl">
                                Galeri Dokumentasi
                            </h2>
                            <p className="text-sm leading-relaxed text-[#604536]">
                                Geser untuk melihat potret kebersamaan komunitas.
                            </p>
                        </div>
                    </header>

                    <GalleryShowcaseCarousel
                        items={galleryItems}
                        collectionId={null}
                        ariaLabel="Galeri dokumentasi komunitas"
                        onItemSelect={(item) => router.visit(galleryHref(item.raw ?? item))}
                        emptyState={
                            <div className="rounded-[24px] border border-dashed border-[#D5C2AA] bg-[#FAF7F2]/92 p-12 text-center">
                                <Icon name="eye" className="mx-auto h-8 w-8 text-[#A18A79]" />
                                <p className="mt-3 font-display text-xl font-semibold text-[#38271F]">
                                    Belum ada foto dokumentasi yang diunggah.
                                </p>
                            </div>
                        }
                    />
                </div>
            </section>
        </AdminLayout>
    );
}
