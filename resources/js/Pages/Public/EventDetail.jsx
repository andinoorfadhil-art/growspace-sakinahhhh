import { Link, router, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import { presentEvent } from '../../Data/presenters';
import PublicLayout from '../../Layouts/PublicLayout';

const HERO_BADGE_CLASSES = 'border-white/25! bg-white/15! text-white! backdrop-blur-xs';

function getQuotaInfo(presentedEvent) {
    if (presentedEvent.status === 'Kuota penuh' || presentedEvent.quotaRemaining <= 0) {
        return { variant: 'danger', label: 'Kuota penuh' };
    }

    if (presentedEvent.quotaRemaining <= 5) {
        return {
            variant: 'warning',
            label: `Hampir penuh · sisa ${presentedEvent.quotaRemaining}`,
        };
    }

    return {
        variant: 'success',
        label: `Terbuka · sisa ${presentedEvent.quotaRemaining} kuota`,
    };
}

export default function EventDetail({ event, myRegistration }) {
    const presented = presentEvent(event, myRegistration);
    const user = usePage().props.auth.user;
    const flash = usePage().props.flash;

    if (!presented) {
        return (
            <PublicLayout title="Kegiatan tidak ditemukan">
                <div className="mx-auto max-w-2xl space-y-5 px-6 py-20 text-center">
                    <Icon name="search" className="mx-auto h-8 w-8 text-taupe" />
                    <h1 className="font-serif text-3xl text-espresso">
                        Kegiatan tidak ditemukan
                    </h1>
                    <p className="text-sm text-mocha/80">
                        Tautan mungkin sudah berubah. Kembali ke katalog untuk melihat kegiatan
                        lainnya.
                    </p>
                    <Button href="/events" variant="primary" size="sm">
                        Kembali ke katalog
                    </Button>
                </div>
            </PublicLayout>
        );
    }

    const quota = getQuotaInfo(presented);
    const descriptionParagraphs = Array.isArray(presented.description)
        ? presented.description
        : (presented.description ?? '')
              .split(/\n+/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean);
    const isRegistrationFull = presented.quotaRemaining <= 0;
    const isRegistrationClosed = presented.rawStatus !== 'upcoming';
    const registrationLabel = isRegistrationFull
        ? 'Kuota penuh'
        : isRegistrationClosed
            ? 'Pendaftaran ditutup'
            : 'Daftar sekarang';

    return (
        <PublicLayout title={presented.title}>
            <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
                <Link
                    href="/events"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-mocha transition-colors hover:text-espresso"
                >
                    <Icon name="arrow-left" className="h-4 w-4" />
                    Kembali ke katalog
                </Link>

                {presented.cover_image_url ? (
                    <div className="relative overflow-hidden rounded-3xl border border-taupe/25 shadow-card">
                        <img
                            src={presented.cover_image_url}
                            alt={presented.title}
                            className="h-[340px] w-full object-cover object-center md:h-[400px]"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1F1812]/90 via-[#1F1812]/50 to-transparent"
                        />

                        <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
                            <div className="max-w-3xl space-y-5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        variant="sand"
                                        className={HERO_BADGE_CLASSES}
                                    >
                                        {presented.category}
                                    </Badge>
                                    <Badge
                                        variant={quota.variant}
                                        className={HERO_BADGE_CLASSES}
                                    >
                                        {quota.label}
                                    </Badge>
                                </div>

                                <h1 className="font-serif text-4xl font-semibold leading-tight text-white sm:text-5xl">
                                    {presented.title}
                                </h1>

                                <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                                    {presented.summary}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="relative overflow-hidden rounded-3xl border border-taupe/25 bg-linear-to-br from-sand/60 via-ivory-light to-sand/30 px-6 py-14 shadow-card sm:px-12">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-gold/25"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full border border-taupe/20"
                        />

                        <div className="relative z-10 max-w-3xl space-y-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="sand">{presented.category}</Badge>
                                <Badge variant={quota.variant}>{quota.label}</Badge>
                            </div>

                            <h1 className="font-serif text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
                                {presented.title}
                            </h1>

                            <p className="max-w-2xl text-sm leading-relaxed text-mocha/85 sm:text-base">
                                {presented.summary}
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
                    <article className="space-y-8">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex items-start gap-3 rounded-xl border border-taupe/20 bg-ivory-light p-4">
                                <Icon name="calendar" className="mt-0.5 h-4 w-4 text-gold" />
                                <div className="text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Tanggal
                                    </p>
                                    <p className="mt-1 text-espresso">{presented.date}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-xl border border-taupe/20 bg-ivory-light p-4">
                                <Icon name="clock" className="mt-0.5 h-4 w-4 text-gold" />
                                <div className="text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Waktu
                                    </p>
                                    <p className="mt-1 text-espresso">{presented.time}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-xl border border-taupe/20 bg-ivory-light p-4">
                                <Icon name="map-pin" className="mt-0.5 h-4 w-4 text-gold" />
                                <div className="text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Tempat
                                    </p>
                                    <p className="mt-1 text-espresso">{presented.location}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-xl border border-taupe/20 bg-ivory-light p-4">
                                <Icon name="user" className="mt-0.5 h-4 w-4 text-gold" />
                                <div className="text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Pemateri
                                    </p>
                                    <p className="mt-1 text-espresso">{presented.speaker}</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Tentang kegiatan
                            </h2>
                            {descriptionParagraphs.map((paragraph, index) => (
                                <p
                                    key={index}
                                    className="text-sm leading-7 text-mocha/90"
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </div>

                        <div className="rounded-2xl border border-gold/30 bg-gold/5 p-6">
                            <h3 className="font-serif text-xl text-espresso">
                                Yang akan kamu bawa pulang
                            </h3>
                            <ul className="mt-4 space-y-2 text-sm text-mocha/90">
                                <li className="flex items-center gap-2">
                                    <Icon
                                        name="check-circle"
                                        className="h-4 w-4 shrink-0 text-gold"
                                    />
                                    Perspektif baru yang bisa langsung dipraktikkan.
                                </li>
                                <li className="flex items-center gap-2">
                                    <Icon
                                        name="check-circle"
                                        className="h-4 w-4 shrink-0 text-gold"
                                    />
                                    Ruang aman untuk bertanya dan berbagi pengalaman.
                                </li>
                                <li className="flex items-center gap-2">
                                    <Icon
                                        name="check-circle"
                                        className="h-4 w-4 shrink-0 text-gold"
                                    />
                                    Koneksi dengan keluarga Muslimah di sekitarmu.
                                </li>
                            </ul>
                        </div>
                    </article>

                    <aside className="h-fit rounded-2xl border border-taupe/25 bg-ivory-light p-6 shadow-card lg:sticky lg:top-24">
                        {flash?.status && (
                            <div
                                role="status"
                                className="mt-5 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
                            >
                                {flash.status}
                            </div>
                        )}

                        <div className="space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                Pendaftaran
                            </p>
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Simpan tempatmu
                            </h2>
                            <p className="text-xs text-mocha/80">
                                {presented.quotaRemaining} dari {presented.quota} kuota masih
                                tersedia.
                            </p>
                        </div>

                        {presented.isRegistered ? (
                            <div className="mt-5 space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="success">Terdaftar</Badge>
                                    {presented.attended && <Badge variant="ivory">Hadir</Badge>}
                                </div>

                                <div className="rounded-xl border border-taupe/20 bg-white/60 p-3 text-xs text-mocha/80">
                                    <p>
                                        Kode pendaftaran:{' '}
                                        <span className="font-medium text-espresso">
                                            {presented.registrationCode}
                                        </span>
                                    </p>
                                    <p className="mt-1">Terdaftar pada {presented.registeredAt}</p>
                                </div>

                                <Button
                                    variant="outline"
                                    size="md"
                                    className="w-full"
                                    onClick={() =>
                                        router.delete(`/events/${event.id}/register`, {
                                            preserveScroll: true,
                                        })
                                    }
                                >
                                    Batalkan pendaftaran
                                </Button>
                            </div>
                        ) : user ? (
                            <div className="mt-5 space-y-3">
                                <Button
                                    variant="gold"
                                    size="md"
                                    className="w-full"
                                    disabled={isRegistrationFull || isRegistrationClosed}
                                    onClick={() =>
                                        router.post(`/events/${event.id}/register`, {
                                            preserveScroll: true,
                                        })
                                    }
                                >
                                    {registrationLabel}
                                </Button>

                                {(isRegistrationFull || isRegistrationClosed) && (
                                    <p className="text-[11px] leading-relaxed text-taupe">
                                        {isRegistrationFull
                                            ? 'Kuota kegiatan ini sudah habis.'
                                            : 'Pendaftaran untuk kegiatan ini sudah ditutup.'}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="mt-5 space-y-3">
                                <Button href="/login" variant="gold" size="md" className="w-full">
                                    Masuk untuk mendaftar
                                </Button>
                                <p className="text-[11px] leading-relaxed text-taupe">
                                    Akun peserta diperlukan untuk mengikuti kajian ini.
                                </p>
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </PublicLayout>
    );
}
