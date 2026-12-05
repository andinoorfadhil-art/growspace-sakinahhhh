import { Link, useForm, usePage } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import ArticleCard from '../../Components/Molecules/ArticleCard';
import FormField from '../../Components/Molecules/FormField';
import { presentArticle, presentRental } from '../../Data/presenters';
import PublicLayout from '../../Layouts/PublicLayout';

const RENTAL_STATUS_VARIANTS = {
    'Menunggu Konfirmasi': 'warning',
    'Sedang Disewa': 'success',
    Dikembalikan: 'ivory',
    Dibatalkan: 'danger',
};

const PAYMENT_STATUS_VARIANTS = {
    Lunas: 'success',
    'Menunggu Verifikasi': 'warning',
    'Belum Bayar': 'sand',
};

const PAYMENT_METHODS = [
    {
        value: 'Tunai saat Kajian',
        label: 'Tunai saat Kajian',
        helper: 'Bayar langsung kepada pengurus saat kajian berlangsung.',
    },
    {
        value: 'Transfer Bank / QRIS',
        label: 'Transfer Bank / QRIS',
        helper: 'Unggah bukti pembayaran agar admin dapat memverifikasi.',
    },
];

const RENTAL_STEPS = [
    'Masuk atau daftar sebagai anggota GrowSpace Sakinah Jambi.',
    'Ajukan sewa buku ini dan pilih metode pembayaran yang nyaman.',
    'Tunggu konfirmasi admin, lalu ambil buku saat kajian berlangsung.',
];

export default function ArticleDetail({ article, relatedArticles, myRental = null, myRentals = [] }) {
    const user = usePage().props.auth?.user ?? null;
    const presented = presentArticle(article);
    const activeRental = presentRental(myRental);
    const rentalHistory = (myRentals ?? [])
        .map((rental) => presentRental(rental))
        .filter(Boolean);
    const presentedRelatedArticles = (relatedArticles ?? [])
        .map((related) => presentArticle(related))
        .filter(Boolean);

    const form = useForm({
        catatan: '',
        metode_pembayaran: 'Tunai saat Kajian',
        bukti_pembayaran: null,
    });

    if (! presented) {
        return (
            <PublicLayout title="Buku tidak ditemukan">
                <div
                    className="min-h-screen w-full bg-cover bg-center bg-fixed bg-no-repeat"
                    style={{ backgroundImage: "url('/images/bunga.jpeg')" }}
                >
                <div className="mx-auto max-w-2xl space-y-5 px-6 py-20 text-center">
                    <Icon name="search" className="mx-auto h-8 w-8 text-taupe" />
                    <h1 className="font-serif text-3xl text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)]">
                        Buku tidak ditemukan
                    </h1>
                    <p className="text-sm text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                        Tautan mungkin sudah berubah. Kembali ke katalog untuk memilih buku
                        lainnya.
                    </p>
                    <Button href="/articles" variant="primary" size="sm">
                        Kembali ke katalog
                    </Button>
                </div>
                </div>
            </PublicLayout>
        );
    }

    const paragraphs = (presented.content ?? '')
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    const isPeserta = user?.role === 'peserta';
    const requiresProof = form.data.metode_pembayaran === 'Transfer Bank / QRIS';

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        if (form.processing) {
            return;
        }

        form.post(`/peserta/articles/${presented.id}/rent`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <PublicLayout title={presented.title}>
            <div
                className="min-h-screen w-full bg-cover bg-center bg-fixed bg-no-repeat"
                style={{ backgroundImage: "url('/images/bunga.jpeg')" }}
            >
            <div className="mx-auto max-w-6xl space-y-10 px-6 py-12">
                <Link
                    href="/articles"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)] transition-colors hover:text-[#FAF0D7]"
                >
                    <Icon name="arrow-left" className="h-4 w-4" />
                    Kembali ke pustaka
                </Link>

                <section className="relative overflow-hidden rounded-3xl border border-sand/60 bg-linear-to-br from-ivory-light via-ivory to-sand/40 px-6 py-12 shadow-card sm:px-12">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full border border-gold/25"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full border border-sand/40"
                    />

                    <div className="relative z-10 mx-auto max-w-3xl space-y-6">
                        {presented.cover_image_url && (
                            <img
                                src={presented.cover_image_url}
                                alt={presented.title}
                                className="h-56 w-full rounded-2xl border border-sand/60 object-cover object-center sm:h-72"
                            />
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="gold">{presented.category}</Badge>
                            <Badge variant="success">Tersedia Disewa</Badge>
                            {presented.rawStatus !== 'published' && (
                                <Badge variant="warning">Draf</Badge>
                            )}
                            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-taupe">
                                <Icon name="calendar" className="h-3.5 w-3.5" />
                                {presented.date}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-taupe">
                                <Icon name="clock" className="h-3.5 w-3.5" />
                                {presented.readingTime} menit baca
                            </span>
                        </div>

                        <h1 className="font-serif text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
                            {presented.title}
                        </h1>

                        <p className="text-sm leading-relaxed text-mocha/85 sm:text-base">
                            {presented.summary}
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                    Biaya Sewa
                                </p>
                                <p className="mt-1 font-serif text-xl font-semibold text-espresso">
                                    {presented.hargaLabel}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-sand bg-ivory px-4 py-3">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                    Lama Peminjaman
                                </p>
                                <p className="mt-1 font-serif text-xl font-semibold text-espresso">
                                    {presented.durasiSewa}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 border-t border-sand/70 pt-5 text-xs text-taupe">
                            <Avatar name={presented.author} size="sm" />
                            <div className="text-left">
                                <p className="font-medium text-espresso">{presented.author}</p>
                                <p className="mt-0.5 inline-flex items-center gap-1">
                                    <Icon name="calendar" className="h-3 w-3" />
                                    {presented.date}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-sand/60 bg-[#FAF7F2]/95 p-6 text-base leading-8 text-espresso shadow-card sm:p-10">
                    {paragraphs.map((paragraph, index) => (
                        <p
                            key={index}
                            className={
                                index === 0
                                    ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-6xl first-letter:font-semibold first-letter:leading-none first-letter:text-gold'
                                    : ''
                            }
                        >
                            {paragraph}
                        </p>
                    ))}

                    <blockquote className="my-8 border-l-2 border-gold pl-6 font-serif text-2xl italic leading-snug text-espresso">
                        “Ilmu yang diamalkan meneduhkan rumah.”
                    </blockquote>
                </article>

                {! user && (
                    <section className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-sand/70 bg-[#FAF7F2] p-6 shadow-card sm:p-9">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="gold">Sewa Buku</Badge>
                            <Badge variant="success">Tersedia Disewa</Badge>
                        </div>

                        <div className="space-y-2">
                            <h2 className="font-serif text-3xl font-semibold text-espresso">
                                Cara Sewa Buku di Sakinah Jambi
                            </h2>
                            <p className="text-sm leading-relaxed text-mocha/85">
                                Tiga langkah sederhana sebelum buku ini sampai ke tanganmu.
                            </p>
                        </div>

                        <ol className="space-y-3">
                            {RENTAL_STEPS.map((step, index) => (
                                <li key={step} className="flex items-start gap-3">
                                    <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-espresso text-xs font-semibold text-ivory">
                                        {index + 1}
                                    </span>
                                    <p className="text-sm leading-relaxed text-mocha/90">{step}</p>
                                </li>
                            ))}
                        </ol>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-gold/40 bg-gold/10 px-4 py-3">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                    Biaya Sewa
                                </p>
                                <p className="mt-1 font-serif text-xl font-semibold text-espresso">
                                    {presented.hargaLabel}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-sand bg-ivory px-4 py-3">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                    Lama Peminjaman
                                </p>
                                <p className="mt-1 font-serif text-xl font-semibold text-espresso">
                                    {presented.durasiSewa}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-sand/70 pt-5 sm:flex-row sm:flex-wrap">
                            <Link
                                href="/login"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#38271F] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#24150E] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
                            >
                                Masuk untuk Menyewa
                                <Icon name="arrow-right" className="h-4 w-4" />
                            </Link>
                            <Link
                                href="/register"
                                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#38271F]/25 bg-[#FAF7F2] px-6 py-3 text-sm font-medium text-[#38271F] transition-colors hover:border-[#C8A86B] hover:bg-[#F3E6D2] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
                            >
                                Belum punya akun? Daftar Anggota
                            </Link>
                        </div>
                    </section>
                )}

                {isPeserta && (
                    <section className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-sand/70 bg-[#FAF7F2] p-6 shadow-card sm:p-9">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="space-y-1">
                                <Badge variant="gold">Sewa Buku</Badge>
                                <h2 className="font-serif text-3xl font-semibold text-espresso">
                                    Ajukan Sewa Buku Ini
                                </h2>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                    Biaya Sewa
                                </p>
                                <p className="font-serif text-xl font-semibold text-espresso">
                                    {presented.hargaLabel}
                                </p>
                                <p className="text-xs text-taupe">{presented.durasiSewa}</p>
                            </div>
                        </div>

                        {activeRental ? (
                            <div className="space-y-3 rounded-2xl border border-gold/40 bg-gold/10 p-5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant={RENTAL_STATUS_VARIANTS[activeRental.status] ?? 'sand'}>
                                        {activeRental.status}
                                    </Badge>
                                    <Badge variant={PAYMENT_STATUS_VARIANTS[activeRental.statusPembayaran] ?? 'sand'}>
                                        {activeRental.statusPembayaran}
                                    </Badge>
                                </div>
                                <p className="text-sm leading-relaxed text-mocha/90">
                                    Kamu sudah memiliki pengajuan sewa aktif untuk buku ini.
                                    Sewa berlangsung {activeRental.tanggalSewa} &ndash;{' '}
                                    {activeRental.tanggalKembali}. Tunggu konfirmasi admin komunitas.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                                {form.errors.rental && (
                                    <div className="rounded-xl border border-mocha/30 bg-mocha/10 px-4 py-3 text-xs text-mocha">
                                        {form.errors.rental}
                                    </div>
                                )}

                                <div className="rounded-xl border border-sand bg-ivory-light px-4 py-3 text-sm">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                        Nomor WhatsApp
                                    </p>
                                    <p className="mt-1 font-medium text-espresso">
                                        {user?.phone || 'Belum diisi'}
                                    </p>
                                    {! user?.phone && (
                                        <Link href="/peserta/profile" className="mt-1 inline-flex text-xs font-medium text-[#9A7637] hover:text-espresso">
                                            Lengkapi nomor WhatsApp di profil
                                        </Link>
                                    )}
                                </div>

                                <FormField
                                    id="rental-notes"
                                    name="catatan"
                                    label="Catatan untuk admin"
                                    as="textarea"
                                    rows={3}
                                    placeholder="Contoh: Saya ikut kajian Sabtu pagi dan bisa mengambil buku di sana."
                                    value={form.data.catatan}
                                    onChange={(changeEvent) => form.setData('catatan', changeEvent.target.value)}
                                    error={form.errors.catatan}
                                />

                                <div className="space-y-2">
                                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-taupe">
                                        Metode Pembayaran
                                    </p>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {PAYMENT_METHODS.map((method) => (
                                            <label
                                                key={method.value}
                                                className={`flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 transition-colors ${
                                                    form.data.metode_pembayaran === method.value
                                                        ? 'border-gold bg-gold/10'
                                                        : 'border-sand bg-ivory-light hover:border-gold/60'
                                                }`}
                                            >
                                                <span className="flex items-center gap-2 text-sm font-semibold text-espresso">
                                                    <input
                                                        type="radio"
                                                        name="metode_pembayaran"
                                                        value={method.value}
                                                        checked={form.data.metode_pembayaran === method.value}
                                                        onChange={(changeEvent) => form.setData('metode_pembayaran', changeEvent.target.value)}
                                                        className="accent-[#38271F]"
                                                    />
                                                    {method.label}
                                                </span>
                                                <span className="text-xs leading-relaxed text-taupe">
                                                    {method.helper}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                    {form.errors.metode_pembayaran && (
                                        <p className="text-xs text-mocha">{form.errors.metode_pembayaran}</p>
                                    )}
                                </div>

                                {requiresProof && (
                                    <FormField
                                        id="rental-proof"
                                        name="bukti_pembayaran"
                                        label="Bukti Pembayaran"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        helper="Unggah JPG, PNG, atau WEBP maksimal 2 MB."
                                        onChange={(changeEvent) => form.setData('bukti_pembayaran', changeEvent.target.files?.[0] ?? null)}
                                        error={form.errors.bukti_pembayaran}
                                    />
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand/70 pt-5">
                                    <p className="text-xs text-taupe">
                                        Pengajuan akan dikonfirmasi admin sebelum buku diserahkan.
                                    </p>
                                    <Button
                                        type="submit"
                                        variant="gold"
                                        size="md"
                                        disabled={form.processing}
                                    >
                                        Ajukan Sewa Buku Ini
                                        <Icon name="arrow-right" className="h-4 w-4" />
                                    </Button>
                                </div>
                            </form>
                        )}

                        {rentalHistory.length > 0 && (
                            <div className="space-y-3 border-t border-sand/70 pt-5">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                    Riwayat Sewa Buku Ini
                                </p>
                                {rentalHistory.map((rental) => (
                                    <div
                                        key={rental.id}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand/70 bg-ivory-light px-4 py-3"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant={RENTAL_STATUS_VARIANTS[rental.status] ?? 'sand'}>
                                                {rental.status}
                                            </Badge>
                                            <Badge variant={PAYMENT_STATUS_VARIANTS[rental.statusPembayaran] ?? 'sand'}>
                                                {rental.statusPembayaran}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-taupe">
                                            {rental.tanggalSewa} &ndash; {rental.tanggalKembali}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {user?.role === 'admin' && (
                    <section className="mx-auto max-w-3xl rounded-3xl border border-sand/70 bg-[#FAF7F2] p-6 shadow-card sm:p-9">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="space-y-1">
                                <Badge variant="ivory">Mode Admin</Badge>
                                <p className="text-sm text-mocha/85">
                                    Kelola harga, lama sewa, dan data penyewa dari halaman Manajemen
                                    Pustaka.
                                </p>
                            </div>
                            <Button href="/admin/articles" variant="outline" size="sm">
                                <Icon name="settings" className="h-3.5 w-3.5" />
                                Kelola Pustaka
                            </Button>
                        </div>
                    </section>
                )}

                {presentedRelatedArticles.length > 0 && (
                    <section className="border-t border-sand/60 pt-10">
                        <div className="mb-6 space-y-1">
                            <h2 className="font-serif text-3xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)]">
                                Buku terkait
                            </h2>
                            <p className="text-sm text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                                Buku lain yang mungkin juga menyentuh perjalananmu.
                            </p>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {presentedRelatedArticles.map((related) => (
                                <ArticleCard key={related.slug} article={related} />
                            ))}
                        </div>
                    </section>
                )}

                <div className="flex justify-center pt-2">
                    <Button href="/articles" variant="outline" size="sm">
                        <Icon name="arrow-left" className="h-3.5 w-3.5" />
                        Kembali ke katalog
                    </Button>
                </div>
            </div>
            </div>
        </PublicLayout>
    );
}
