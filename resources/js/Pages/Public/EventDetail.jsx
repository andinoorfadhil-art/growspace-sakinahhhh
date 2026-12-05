import { Link, router, useForm, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import { formatRupiah, presentEvent } from '../../Data/presenters';
import PublicLayout from '../../Layouts/PublicLayout';

const HERO_BADGE_CLASSES = 'border-ivory/25! bg-ivory/15! text-[#FAF0D7]! backdrop-blur-xs';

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
    const registrationForm = useForm({
        metode_pembayaran: 'Tunai saat Kegiatan',
        bukti_pembayaran: null,
    });

    if (!presented) {
        return (
            <PublicLayout title="Kegiatan tidak ditemukan">
                <div className="mx-auto max-w-2xl space-y-5 px-6 py-20 text-center">
                    <Icon name="search" className="mx-auto h-8 w-8 text-taupe" />
                    <h1 className="font-serif text-3xl text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)]">
                        Kegiatan tidak ditemukan
                    </h1>
                    <p className="text-sm text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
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
            : presented.isPaid
                ? 'Daftar & Kirim Pembayaran'
                : 'Daftar sekarang';

    const handleRegister = (submitEvent) => {
        submitEvent.preventDefault();

        if (registrationForm.processing) {
            return;
        }

        registrationForm.post(`/events/${event.id}/register`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                registrationForm.reset();
                registrationForm.clearErrors();
            },
        });
    };

    return (
        <PublicLayout title={presented.title}>
            <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
                <Link
                    href="/events"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)] transition-colors hover:text-[#FAF0D7]"
                >
                    <Icon name="arrow-left" className="h-4 w-4" />
                    Kembali ke katalog
                </Link>

                {presented.cover_image_url ? (
                    <div className="relative overflow-hidden rounded-3xl border border-sand/60 shadow-card">
                        <img
                            src={presented.cover_image_url}
                            alt={presented.title}
                            className="h-[340px] w-full object-cover object-center md:h-[400px]"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-linear-to-t from-espresso/90 via-espresso/50 to-transparent"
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
                                    <Badge variant={presented.isPaid ? 'gold' : 'success'} className={HERO_BADGE_CLASSES}>
                                        Biaya Pendaftaran: {presented.biayaLabel}
                                    </Badge>
                                </div>

                                <h1 className="font-serif text-4xl font-semibold leading-tight text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-5xl">
                                    {presented.title}
                                </h1>

                                <p className="max-w-2xl text-sm leading-relaxed text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)] sm:text-base">
                                    {presented.summary}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="relative overflow-hidden rounded-3xl border border-sand/60 bg-linear-to-br from-ivory-light via-ivory to-sand/40 px-6 py-14 shadow-card sm:px-12">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-gold/25"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full border border-sand/40"
                        />

                        <div className="relative z-10 max-w-3xl space-y-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="sand">{presented.category}</Badge>
                                <Badge variant={quota.variant}>{quota.label}</Badge>
                                <Badge variant={presented.isPaid ? 'gold' : 'success'}>
                                    Biaya Pendaftaran: {presented.biayaLabel}
                                </Badge>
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
                            <div className="flex items-start gap-3 rounded-xl border border-sand/40 bg-ivory-light growspace-glass-card p-4">
                                <Icon name="calendar" className="mt-0.5 h-4 w-4 text-taupe" />
                                <div className="text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Tanggal
                                    </p>
                                    <p className="mt-1 text-espresso">{presented.date}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-xl border border-sand/40 bg-ivory-light growspace-glass-card p-4">
                                <Icon name="clock" className="mt-0.5 h-4 w-4 text-taupe" />
                                <div className="text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Waktu
                                    </p>
                                    <p className="mt-1 text-espresso">{presented.time}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-xl border border-sand/40 bg-ivory-light growspace-glass-card p-4">
                                <Icon name="map-pin" className="mt-0.5 h-4 w-4 text-taupe" />
                                <div className="text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Tempat
                                    </p>
                                    <p className="mt-1 text-espresso">{presented.location}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 rounded-xl border border-sand/40 bg-ivory-light growspace-glass-card p-4">
                                <Icon name="user" className="mt-0.5 h-4 w-4 text-taupe" />
                                <div className="text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Pemateri
                                    </p>
                                    <p className="mt-1 text-espresso">{presented.speaker}</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h2 className="font-serif text-2xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)]">
                                Tentang kegiatan
                            </h2>
                            {descriptionParagraphs.map((paragraph, index) => (
                                <p
                                    key={index}
                                    className="text-sm leading-7 text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]"
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </div>

                        <div className="rounded-2xl border border-gold/30 bg-[#FAF7F2]/95 p-6">
                            <h3 className="font-serif text-xl text-espresso">
                                Yang akan kamu bawa pulang
                            </h3>
                            <ul className="mt-4 space-y-2 text-sm text-mocha/90">
                                <li className="flex items-center gap-2">
                                    <Icon
                                        name="check-circle"
                                        className="h-4 w-4 shrink-0 text-mocha"
                                    />
                                    Perspektif baru yang bisa langsung dipraktikkan.
                                </li>
                                <li className="flex items-center gap-2">
                                    <Icon
                                        name="check-circle"
                                        className="h-4 w-4 shrink-0 text-mocha"
                                    />
                                    Ruang aman untuk bertanya dan berbagi pengalaman.
                                </li>
                                <li className="flex items-center gap-2">
                                    <Icon
                                        name="check-circle"
                                        className="h-4 w-4 shrink-0 text-mocha"
                                    />
                                    Koneksi dengan keluarga Muslimah di sekitarmu.
                                </li>
                            </ul>
                        </div>
                    </article>

                    <aside className="h-fit rounded-2xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card lg:sticky lg:top-24">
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
                            <div className="mt-3">
                                <Badge variant={presented.isPaid ? 'gold' : 'success'}>
                                    Biaya Pendaftaran: {presented.biayaLabel}
                                </Badge>
                            </div>
                        </div>

                        {presented.isRegistered ? (
                            <div className="mt-5 space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="success">Terdaftar</Badge>
                                    {presented.attended && <Badge variant="ivory">Hadir</Badge>}
                                </div>

                                <div className="rounded-xl border border-sand/40 bg-sand/30 p-3 text-xs text-mocha/80">
                                    <p>
                                        Kode pendaftaran:{' '}
                                        <span className="font-medium text-espresso">
                                            {presented.registrationCode}
                                        </span>
                                    </p>
                                    <p className="mt-1">Terdaftar pada {presented.registeredAt}</p>
                                </div>

                                {presented.isPaid && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge
                                            variant={
                                                presented.paymentStatus === 'Lunas'
                                                    ? 'success'
                                                    : presented.paymentStatus === 'Menunggu Verifikasi'
                                                        ? 'gold'
                                                        : 'warning'
                                            }
                                        >
                                            {presented.paymentStatus ?? 'Belum Bayar'}
                                        </Badge>
                                        <span className="text-xs text-taupe">
                                            Nominal bayar {formatRupiah(presented.nominalBayar)} · {presented.metodePembayaran}
                                        </span>
                                    </div>
                                )}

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
                            <form onSubmit={handleRegister} className="mt-5 space-y-3">
                                {presented.isPaid && (
                                    <div className="space-y-3 rounded-xl border border-sand/40 bg-sand/30 p-3">
                                        <div>
                                            <label htmlFor="metode_pembayaran" className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                                Metode Pembayaran
                                            </label>
                                            <select
                                                id="metode_pembayaran"
                                                name="metode_pembayaran"
                                                value={registrationForm.data.metode_pembayaran}
                                                onChange={(changeEvent) =>
                                                    registrationForm.setData('metode_pembayaran', changeEvent.target.value)
                                                }
                                                className="w-full rounded-xl border border-sand bg-ivory-light px-3 py-2.5 text-sm text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
                                            >
                                                <option value="Tunai saat Kegiatan">Tunai saat Kegiatan</option>
                                                <option value="Transfer Bank / QRIS">Transfer Bank / QRIS</option>
                                            </select>
                                            {registrationForm.errors.metode_pembayaran && (
                                                <p className="mt-1 text-xs text-mocha">{registrationForm.errors.metode_pembayaran}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="bukti_pembayaran" className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                                Upload Bukti Pembayaran
                                            </label>
                                            <input
                                                id="bukti_pembayaran"
                                                name="bukti_pembayaran"
                                                type="file"
                                                accept="image/*"
                                                onChange={(changeEvent) =>
                                                    registrationForm.setData(
                                                        'bukti_pembayaran',
                                                        changeEvent.target.files?.[0] ?? null,
                                                    )
                                                }
                                                className="w-full text-xs text-taupe file:mr-3 file:rounded-full file:border-0 file:bg-gold file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-espresso"
                                            />
                                            <p className="mt-1 text-[11px] text-taupe">
                                                Opsional. Jika diunggah, status otomatis Menunggu Verifikasi. JPG/PNG/WebP, maks 2 MB.
                                            </p>
                                            {registrationForm.errors.bukti_pembayaran && (
                                                <p className="mt-1 text-xs text-mocha">{registrationForm.errors.bukti_pembayaran}</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    variant="gold"
                                    size="md"
                                    className="w-full"
                                    disabled={isRegistrationFull || isRegistrationClosed || registrationForm.processing}
                                >
                                    {registrationForm.processing ? 'Mengirim...' : registrationLabel}
                                </Button>

                                {(isRegistrationFull || isRegistrationClosed) && (
                                    <p className="text-[11px] leading-relaxed text-taupe">
                                        {isRegistrationFull
                                            ? 'Kuota kegiatan ini sudah habis.'
                                            : 'Pendaftaran untuk kegiatan ini sudah ditutup.'}
                                    </p>
                                )}
                            </form>
                        ) : (
                            <div className="mt-5 space-y-3">
                                <Button href="/login" variant="gold" size="md" className="w-full">
                                    Masuk untuk Mendaftar Kegiatan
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

