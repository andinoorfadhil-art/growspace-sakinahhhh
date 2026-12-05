import { Link, usePage } from '@inertiajs/react';
import Badge from '../Components/Atoms/Badge';
import Button from '../Components/Atoms/Button';
import Icon from '../Components/Atoms/Icon';
import ArticleGrid from '../Components/Organisms/ArticleGrid';
import CommunityFooter from '../Components/CommunityFooter';
import EventGrid from '../Components/Organisms/EventGrid';
import { presentArticle, presentEvent, presentGallery } from '../Data/presenters';
import PublicLayout from '../Layouts/PublicLayout';

const DEFAULT_HERO_IMAGE = '/images/hero-kajian.jpg';
const DEFAULT_HERO_CAPTION = 'Majelis Ilmu & Kajian Muslimah · Sakinah Jambi';

function appendCacheBust(url, version) {
    const cacheBust = version === null || version === undefined || version === '' ? null : String(version);

    if (cacheBust === null) {
        return url;
    }

    const separator = url.includes('?') ? '&' : '?';

    return `${url}${separator}v=${encodeURIComponent(cacheBust)}`;
}

function heroImageUrl(path, version = null) {
    if (!path) {
        return DEFAULT_HERO_IMAGE;
    }

    const raw = String(path);

    if (raw.startsWith('http://') || raw.startsWith('https://')) {
        return appendCacheBust(raw, version);
    }

    let normalized = raw.replace(/^\/+/, '');

    if (normalized.startsWith('storage/')) {
        normalized = normalized.slice('storage/'.length).replace(/^\/+/, '');
    }

    return appendCacheBust(`/storage/${normalized}`, version);
}

export default function Welcome({ stats = [], events = [], articles = [], myRegistrations = [], galleries = [] }) {
    const settings = usePage().props.settings ?? {};
    const heroImage = heroImageUrl(settings.hero_image, settings.hero_image_version ?? null);
    const heroCaption = settings.hero_image_caption || DEFAULT_HERO_CAPTION;

    const registrationsByEvent = myRegistrations.reduce((grouped, registration) => {
        grouped[registration.event_id] = registration;

        return grouped;
    }, {});

    const upcomingEvents = events
        .filter((event) => event.status !== 'draft')
        .slice(0, 6)
        .map((event) => presentEvent(event, registrationsByEvent[event.id]));
    const publishedArticles = articles.slice(0, 3).map(presentArticle);
    const galleryItems = galleries
        .map(presentGallery)
        .filter((gallery) => Boolean(gallery?.image));

    return (
        <PublicLayout title="Beranda" showFooter={false}>
            {/* Section 1 — Hero (full-screen ruang kajian) */}
            <section className="relative isolate flex min-h-screen w-full flex-col justify-center bg-[url('/images/bubbbb.jpeg')] bg-cover bg-center bg-no-repeat py-20">
                <div className="pointer-events-none absolute inset-0 bg-[#1E1610]/55" aria-hidden="true" />
                <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-7">
                            <p className="text-xs uppercase tracking-[0.16em] text-[#E5D3B3]/80">
                                + Ruang Tumbuh Keluarga Muslimah
                            </p>

                            <h1 className="mt-3 font-['Playfair_Display'] text-4xl font-bold leading-[1.12] text-[#F7EFE5] sm:text-5xl lg:text-[52px]">
                                Tumbuh pelan, tumbuh bersama.
                            </h1>

                            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F5ECE0]/90 lg:text-lg">
                                Temukan kajian, cerita, dan pertemuan yang menghangatkan hari-harimu di
                                GrowSpace Sakinah Jambi.
                            </p>

                            <div className="mt-6 flex flex-wrap items-center gap-3">
                                <Button
                                    href="/events"
                                    variant="gold"
                                    size="md"
                                    className="bg-[#F5EFE6]! text-[#38271F]! hover:bg-[#FAF7F2]!"
                                >
                                    Jelajahi kegiatan
                                    <Icon name="arrow-right" className="h-4 w-4" />
                                </Button>
                                <Button
                                    href="/articles"
                                    variant="outline"
                                    size="md"
                                    className="border-[#F5ECE0]/60! text-[#F5ECE0]! hover:border-[#F5ECE0]/90! hover:bg-[#F5ECE0]/10!"
                                >
                                    Jelajahi pustaka
                                </Button>
                            </div>

                            <p className="mt-5 text-xs text-[#E5D3B3]/80 sm:text-sm">
                                Kajian &amp; Ilmu · Ukhuwah · Tumbuh bersama
                            </p>
                        </div>

                        <figure className="lg:col-span-5">
                            <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30">
                                <img
                                    src={heroImage}
                                    alt="Majelis ilmu dan kajian Muslimah Sakinah Jambi"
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

            {/* Section 2 — Tentang Kami / Profil Sakinah (full-screen batik gelap) */}
            <section
                id="komunitas"
                className="flex min-h-screen w-full scroll-mt-24 flex-col justify-center bg-[#231712] bg-[url('/images/background.png')] bg-cover bg-center bg-no-repeat py-20"
            >
                <div className="mx-auto w-full max-w-6xl px-6">
                    <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="lg:col-span-7">
                            <p className="text-xs uppercase tracking-[0.18em] text-[#D4AF37]">
                                Tentang Kami
                            </p>

                            <h2 className="mt-2 font-serif text-3xl text-[#F7EFE5] lg:text-4xl">
                                Komunitas Muslimah Sakinah Jambi
                            </h2>

                            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#F5ECE0]/85 sm:text-base">
                                <p>
                                    GrowSpace adalah ruang kecil di Jambi tempat keluarga Muslimah
                                    bertemu, belajar, dan saling menguatkan. Kami merawat ilmu lewat
                                    kajian, merawat ukhuwah lewat kegiatan, dan merawat hari lewat
                                    cerita-cerita yang jujur.
                                </p>
                                <p>
                                    Tumbuh tidak perlu tergesa. Di sini, setiap langkah pelan pun punya
                                    tempat untuk disyukuri.
                                </p>
                            </div>

                            {stats.length > 0 && (
                                <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
                                    {stats.map((stat) => (
                                        <div key={stat.label}>
                                            <p className="font-serif text-2xl font-semibold text-[#F7EFE5]">
                                                {stat.value}
                                            </p>
                                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#E5D3B3]/70">
                                                {stat.label}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <Button
                                href="/#komunitas"
                                variant="outline"
                                size="sm"
                                className="mt-5 border-[#E5D3B3]/50! text-[#F7EFE5]! hover:border-[#D4AF37]! hover:bg-[#F5EFE6]/10!"
                            >
                                Kenali kami lebih dekat
                                <Icon name="arrow-right" className="h-3.5 w-3.5" />
                            </Button>
                        </div>

                        <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#F5EFE6] p-8 text-[#38271F] shadow-lg lg:col-span-5">
                            <span
                                aria-hidden="true"
                                className="font-serif text-5xl leading-none text-[#38271F]/40"
                            >
                                “
                            </span>
                            <blockquote className="mt-2 font-serif text-2xl italic leading-snug text-[#38271F]">
                                “Ilmu yang diamalkan meneduhkan rumah.”
                            </blockquote>

                            <div className="mt-5 flex flex-wrap items-center gap-2">
                                {['Anggota Komunitas', 'Bahan Mengajar', 'Pustaka Sakinah'].map(
                                    (tag) => (
                                        <span
                                            key={tag}
                                            className="rounded-full border border-[#38271F]/15 bg-white/55 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#38271F]"
                                        >
                                            {tag}
                                        </span>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Section 3 — Kegiatan Komunitas (full-screen foto kegiatan) */}
            <section
                className="relative isolate flex min-h-screen w-full flex-col justify-center bg-cover bg-center bg-no-repeat py-20"
                style={{ backgroundImage: "url('/images/angsa.jpg')" }}
            >
                <div className="relative z-10 mx-auto w-full max-w-6xl px-6">
                    <EventGrid
                        events={upcomingEvents}
                        maxItems={3}
                        showAllLink
                        allEventsHref="/events"
                        activeBadgeVariant="espresso"
                        headingClassName="text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
                        subtitleClassName="text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
                        cardClassName="border-[#38271F]/10! bg-[#FAF7F2]!"
                        searchResetClassName="rounded-full bg-[#24150E]/35! px-3! py-1.5! text-[#F7EFE5]! transition-colors hover:bg-[#24150E]/55! hover:text-[#FAF0D7]!"
                        actionClassName="border-[#FAF7F2]! bg-[#FAF7F2]! text-[#261913]! transition-colors hover:bg-white! hover:text-[#261913]!"
                    />
                </div>
            </section>

            {/* Section 4 — Pustaka (full-screen foto bunga) */}
            <section
                className="flex min-h-screen w-full flex-col justify-center bg-cover bg-center bg-no-repeat py-20"
                style={{ backgroundImage: "url('/images/bunga.jpeg')" }}
            >
                <div className="mx-auto w-full max-w-6xl px-6">
                    <ArticleGrid
                        articles={publishedArticles}
                        headingClassName="text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
                        subtitleClassName="text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
                        actionClassName="border-[#FAF7F2]! bg-[#FAF7F2]! text-[#261913]! transition-colors hover:bg-white! hover:text-[#261913]!"
                        cardClassName="border-[#D8CBB8]! bg-[#FAF7F2]!"
                    />
                </div>
            </section>

            {/* Section 5 — Galeri / Dokumentasi (full-screen warm champagne) */}
            <section className="flex min-h-screen h-auto w-full flex-col justify-center bg-[#EDE0CC] py-16 lg:py-20">
                <div className="mx-auto w-full max-w-6xl px-6">
                    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="max-w-2xl space-y-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6A32]">
                                04 / Galeri
                            </p>
                            <h2 className="font-serif text-3xl font-semibold text-[#38271F] sm:text-4xl">
                                Galeri Dokumentasi
                            </h2>
                            <p className="text-sm leading-relaxed text-[#604536]">
                                Potret kebersamaan komunitas: kajian, pertemuan, dan momen kecil yang
                                merawat ukhuwah.
                            </p>
                        </div>

                        <Button
                            href="/galeri"
                            variant="outline"
                            size="sm"
                            className="shrink-0 border-[#38271F]/25! text-[#38271F]! transition-colors hover:border-[#38271F]! hover:bg-[#38271F]! hover:text-[#F7EFE5]!"
                        >
                            Lihat semua galeri
                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                        </Button>
                    </div>

                    {galleryItems.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {galleryItems.slice(0, 6).map((gallery) => (
                                <Link
                                    key={gallery.id}
                                    href="/galeri"
                                    className="group overflow-hidden rounded-3xl border border-[#38271F]/15 bg-[#FAF7F2] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(56,39,31,0.16)]"
                                >
                                    <div className="overflow-hidden">
                                        <img
                                            src={gallery.image}
                                            alt={gallery.title}
                                            loading="lazy"
                                            className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-64 lg:h-72"
                                        />
                                    </div>
                                    <div className="space-y-1 bg-[#FAF7F2] px-5 py-4">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A6A32]">
                                            {gallery.category ?? 'Dokumentasi'}
                                        </p>
                                        <h3 className="line-clamp-1 text-base font-medium leading-snug text-[#38271F] lg:text-lg">
                                            {gallery.title}
                                        </h3>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-[#38271F]/15 bg-[#FAF7F2] p-8 text-center">
                            <Icon name="eye" className="mx-auto h-8 w-8 text-[#A18A79]" />
                            <p className="mt-3 font-serif text-xl font-semibold text-[#38271F]">
                                Belum ada dokumentasi foto yang diunggah.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Section 6 — CTA Gabung Komunitas + Footer (satu layar penuh) */}
            <div className="flex min-h-screen w-full flex-col justify-between bg-[#261913] text-[#F7EFE5] [&>footer]:border-t-[#D4AF37]/15">
                <section className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                    <div className="mx-auto max-w-2xl space-y-5">
                        <Badge variant="gold">Gabung komunitas</Badge>

                        <h2 className="font-serif text-3xl font-semibold text-[#FAF0D7] sm:text-4xl">
                            Ruang untuk bertumbuh bersama.
                        </h2>

                        <p className="text-sm leading-relaxed text-[#E5D3B3]/85">
                            Jangan berjalan sendirian. Temukan teman seperjuangan, ilmu yang
                            menenangkan, dan kegiatan yang bisa kamu ikuti mulai hari ini.
                        </p>

                        <Button
                            href="/register"
                            variant="gold"
                            size="md"
                            className="bg-[#F5EFE6]! text-[#38271F]! hover:bg-[#FAF7F2]!"
                        >
                            Daftar sekarang
                            <Icon name="arrow-right" className="h-4 w-4" />
                        </Button>
                    </div>
                </section>

                <CommunityFooter role="public" className="relative z-10" />
            </div>
        </PublicLayout>
    );
}
