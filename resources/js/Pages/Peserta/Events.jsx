import { useMemo, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import { formatRupiah, presentEvent, presentRegistration } from '../../Data/presenters';
import PesertaLayout from '../../Layouts/PesertaLayout';

const FILTERS = ['Semua', 'Akan Datang', 'Selesai'];

const PAYMENT_STATUS_VARIANTS = {
    'Belum Bayar': 'warning',
    'Menunggu Verifikasi': 'gold',
    Lunas: 'success',
};

function EventPaymentProofForm({ eventId }) {
    const form = useForm({
        metode_pembayaran: 'Transfer Bank / QRIS',
        bukti_pembayaran: null,
    });

    const submit = (submitEvent) => {
        submitEvent.preventDefault();

        if (form.processing) {
            return;
        }

        form.post(`/events/${eventId}/register/payment`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                form.reset();
                form.clearErrors();
            },
        });
    };

    return (
        <form onSubmit={submit} className="mt-3 space-y-2 rounded-2xl border border-sand/60 bg-sand/30 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-taupe">
                Unggah ulang bukti bayar
            </p>
            <select
                value={form.data.metode_pembayaran}
                onChange={(event) => form.setData('metode_pembayaran', event.target.value)}
                className="w-full rounded-xl border border-sand bg-ivory-light px-3 py-2 text-xs text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
            >
                <option value="Tunai saat Kegiatan">Tunai saat Kegiatan</option>
                <option value="Transfer Bank / QRIS">Transfer Bank / QRIS</option>
            </select>
            <input
                type="file"
                accept="image/*"
                required
                onChange={(event) => form.setData('bukti_pembayaran', event.target.files?.[0] ?? null)}
                className="w-full text-xs text-taupe file:mr-3 file:rounded-full file:border-0 file:bg-gold file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-espresso"
            />
            {form.errors.bukti_pembayaran && (
                <p className="text-xs text-mocha">{form.errors.bukti_pembayaran}</p>
            )}
            <Button type="submit" variant="outline" size="sm" disabled={form.processing}>
                {form.processing ? 'Mengirim...' : 'Kirim bukti bayar'}
            </Button>
        </form>
    );
}

function ConfirmationModal({ registration, userName, onClose }) {
    const { event } = registration;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Kartu konfirmasi kehadiran"
            onClick={onClose}
            className="fixed inset-0 z-60 flex items-center justify-center bg-espresso/50 p-4"
        >
            <div
                onClick={(clickEvent) => clickEvent.stopPropagation()}
                className="w-full max-w-md rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-editorial"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/10 text-mocha">
                            <Icon name="check-circle" className="h-5 w-5" />
                        </span>
                        <div>
                            <h2 className="font-serif text-xl font-semibold text-espresso">
                                Konfirmasi kehadiran
                            </h2>
                            <p className="text-[11px] uppercase tracking-[0.12em] text-taupe">
                                GrowSpace · Sakinah Jambi
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup konfirmasi"
                        className="cursor-pointer rounded-full p-1 text-taupe transition-colors hover:bg-sand/40 hover:text-espresso"
                    >
                        <Icon name="x" className="h-5 w-5" />
                    </button>
                </div>

                <div className="mt-6 rounded-2xl border border-dashed border-gold/50 bg-gold/5 p-5 text-center">
                    <Icon name="sparkles" className="mx-auto h-6 w-6 text-taupe" />
                    <p className="mt-3 font-serif text-2xl leading-snug text-espresso">
                        {registration.eventTitle}
                    </p>
                    <p className="mt-3 text-xs text-mocha">{event?.date ?? '—'}</p>
                    <p className="text-xs text-mocha">{event?.time ?? '—'}</p>
                    <p className="mt-1 text-xs text-mocha">
                        {event?.location ?? 'Lokasi belum diumumkan'}
                    </p>

                    <div className="mt-5 border-t border-dashed border-gold/40 pt-4">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-taupe">
                            Kode pendaftaran
                        </p>
                        <p className="mt-1 font-serif text-xl tracking-[0.12em] text-espresso">
                            {registration.registrationCode}
                        </p>
                    </div>
                </div>

                <dl className="mt-5 space-y-2 text-xs">
                    <div className="flex justify-between gap-3">
                        <dt className="text-taupe">Atas nama</dt>
                        <dd className="text-right font-medium text-espresso">{userName}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-taupe">Terdaftar pada</dt>
                        <dd className="text-right text-espresso">{registration.registeredAt}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-taupe">Status</dt>
                        <dd className="text-right text-espresso">
                            {registration.attended ? 'Sudah hadir' : 'Menunggu kehadiran'}
                        </dd>
                    </div>
                </dl>

                <Button type="button" variant="primary" size="md" onClick={onClose} className="mt-6 w-full">
                    Tutup
                </Button>
            </div>
        </div>
    );
}

export default function Events({ registrations = [], availableEvents = [] }) {
    const userName = usePage().props.auth?.user?.name ?? 'Sakinah';
    const [filter, setFilter] = useState('Semua');
    const [selected, setSelected] = useState(null);

    const presentedRegistrations = useMemo(
        () => registrations.map((registration) => presentRegistration(registration)).filter(Boolean),
        [registrations],
    );
    const presentedAvailableEvents = useMemo(
        () => availableEvents.map((event) => presentEvent(event, null)).filter(Boolean),
        [availableEvents],
    );

    const filteredRegistrations = presentedRegistrations.filter((registration) => {
        if (filter === 'Semua') {
            return true;
        }

        if (filter === 'Akan Datang') {
            return registration.rawStatus === 'registered';
        }

        return (
            registration.rawStatus === 'attended' ||
            registration.event?.rawStatus === 'completed' ||
            registration.rawStatus === 'cancelled'
        );
    });

    const handleCancel = (registration) => {
        router.delete(`/events/${registration.event_id}/register`, {
            preserveScroll: true,
        });
    };

    const handleRegister = (event) => {
        router.post(
            `/events/${event.id}/register`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <PesertaLayout
            title="Kegiatan Saya"
            activePath="/peserta/events"
            fluid
        >
            <div className="relative isolate w-full bg-[url('/images/kegiatan.jpg')] bg-cover bg-center bg-fixed bg-no-repeat">
                <div className="pointer-events-none absolute inset-0 bg-[#231712]/70" aria-hidden="true" />
                <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">
                    <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-3">
                        <Badge variant="gold">Kegiatan saya</Badge>
                        <h1 className="font-serif text-3xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-4xl">
                            Perjalanan kegiatanmu
                        </h1>
                        <p className="text-sm text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                            Simpan kartu konfirmasi kehadiran dan lihat kembali kegiatan yang
                            sudah kamu ikuti bersama komunitas.
                        </p>
                    </div>

                    <Button href="/events" variant="outline" size="sm" className="border-[#E8CFA0]/80! text-[#FAF0D7]! bg-[#24150E]/45! backdrop-blur-xs hover:bg-[#FAF0D7]! hover:text-[#38271F]! transition-colors">
                        Jelajahi kajian lain
                        <Icon name="arrow-right" className="h-3.5 w-3.5" />
                    </Button>
                </header>

                <div className="flex flex-wrap items-center gap-2">
                    {FILTERS.map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setFilter(item)}
                            className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light"
                        >
                            <Badge variant={filter === item ? 'espresso' : 'sand'}>{item}</Badge>
                        </button>
                    ))}
                    <span className="ml-1 text-xs text-[#E5D3B3]/90">
                        {filteredRegistrations.length} kegiatan ditampilkan
                    </span>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    {filteredRegistrations.map((registration) => {
                        const { event } = registration;
                        const statusVariant =
                            registration.rawStatus === 'registered'
                                ? 'success'
                                : registration.rawStatus === 'attended'
                                  ? 'mocha'
                                  : 'sand';

                        return (
                            <article
                                key={registration.id}
                                className="flex flex-col rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant={event?.category === 'Kajian' ? 'gold' : 'sand'}>
                                            {event?.category ?? 'Kajian'}
                                        </Badge>
                                        <Badge variant={statusVariant}>
                                            {registration.status}
                                        </Badge>
                                        <Badge variant={PAYMENT_STATUS_VARIANTS[registration.statusPembayaran ?? 'Belum Bayar'] ?? 'warning'}>
                                            {registration.statusPembayaran ?? 'Belum Bayar'}
                                        </Badge>
                                    </div>
                                    <span className="text-[11px] tracking-[0.08em] text-taupe">
                                        {registration.registrationCode}
                                    </span>
                                </div>

                                <h2 className="mt-4 font-serif text-2xl font-semibold leading-snug text-espresso">
                                    {registration.eventTitle}
                                </h2>
                                <p className="mt-2 text-sm leading-relaxed text-mocha/85">
                                    {event?.summary ?? ''}
                                </p>

                                <div className="mt-5 space-y-2.5 text-xs text-mocha">
                                    <p className="flex items-start gap-2">
                                        <Icon name="calendar" className="mt-px h-4 w-4 shrink-0 text-taupe" />
                                        {event?.date ?? '—'} · {event?.time ?? '—'}
                                    </p>
                                    <p className="flex items-start gap-2">
                                        <Icon name="map-pin" className="mt-px h-4 w-4 shrink-0 text-taupe" />
                                        {event?.location ?? 'Lokasi belum diumumkan'}
                                    </p>
                                    <p className="flex items-start gap-2">
                                        <Icon name="user" className="mt-px h-4 w-4 shrink-0 text-taupe" />
                                        {event?.speaker ?? 'Pembicara belum diumumkan'}
                                    </p>
                                    <p className="flex items-start gap-2">
                                        <Icon name="clipboard" className="mt-px h-4 w-4 shrink-0 text-taupe" />
                                        Biaya Pendaftaran: {event?.biayaLabel ?? formatRupiah(event?.biayaPendaftaran ?? event?.biaya_pendaftaran ?? 0)} ·{' '}
                                        {formatRupiah(registration.nominalBayar ?? 0)} ditagihkan · {registration.metodePembayaran}
                                    </p>
                                </div>

                                {registration.statusPembayaran === 'Belum Bayar' && event?.isPaid && (
                                    <EventPaymentProofForm eventId={registration.event_id} />
                                )}

                                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sand/70 pt-4">
                                    <Button
                                        href={
                                            event?.slug
                                                ? `/events/${event.slug}`
                                                : '/events'
                                        }
                                        variant="ghost"
                                        size="sm"
                                    >
                                        Lihat detail
                                        <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                    </Button>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {registration.rawStatus === 'registered' && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleCancel(registration)}
                                                className="text-mocha hover:text-espresso"
                                            >
                                                Batalkan
                                            </Button>
                                        )}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setSelected(registration)}
                                        >
                                            <Icon name="check-circle" className="h-3.5 w-3.5" />
                                            Lihat konfirmasi
                                        </Button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                {filteredRegistrations.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-sand/60 bg-ivory-light growspace-glass-card px-6 py-14 text-center text-sm text-mocha">
                        Belum ada kegiatan pada filter ini.
                    </div>
                )}

                <section className="space-y-5 rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
                    <div className="space-y-1">
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            Kajian yang belum kamu daftarkan
                        </h2>
                        <p className="text-sm text-mocha/80">
                            Masih ada ruang untuk belajar bersama. Pilih kajian yang sesuai denganmu.
                        </p>
                    </div>

                    <div className="grid gap-5 lg:grid-cols-2">
                        {presentedAvailableEvents.map((event) => (
                            <article
                                key={event.id}
                                className="flex flex-col rounded-2xl border border-sand/70 bg-ivory-light growspace-glass-card p-5"
                            >
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="gold">{event.category ?? 'Kajian'}</Badge>
                                    <Badge variant={event.quotaRemaining > 0 ? 'success' : 'danger'}>
                                        {event.quotaRemaining > 0
                                            ? `${event.quotaRemaining} kuota tersisa`
                                            : 'Kuota penuh'}
                                    </Badge>
                                    <Badge variant={event.isPaid ? 'gold' : 'success'}>
                                        Biaya Pendaftaran: {event.biayaLabel ?? formatRupiah(event.biayaPendaftaran ?? 0)}
                                    </Badge>
                                </div>

                                <h3 className="mt-4 font-serif text-xl font-semibold leading-snug text-espresso">
                                    {event.title}
                                </h3>
                                <p className="mt-2 text-xs leading-relaxed text-mocha/85">
                                    {event.summary}
                                </p>

                                <div className="mt-4 space-y-2 text-xs text-mocha">
                                    <p className="flex items-start gap-2">
                                        <Icon name="calendar" className="mt-px h-4 w-4 shrink-0 text-taupe" />
                                        {event.date} · {event.time}
                                    </p>
                                    <p className="flex items-start gap-2">
                                        <Icon name="map-pin" className="mt-px h-4 w-4 shrink-0 text-taupe" />
                                        {event.location ?? 'Lokasi belum diumumkan'}
                                    </p>
                                </div>

                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sand/70 pt-4">
                                    <Button
                                        href={event.slug ? `/events/${event.slug}` : '/events'}
                                        variant="ghost"
                                        size="sm"
                                    >
                                        Lihat detail
                                        <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                    </Button>
                                    {event.isPaid ? (
                                        <Button
                                            href={event.slug ? `/events/${event.slug}` : '/events'}
                                            variant="gold"
                                            size="sm"
                                            disabled={event.quotaRemaining <= 0}
                                        >
                                            Daftar & Bayar
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            variant="gold"
                                            size="sm"
                                            disabled={event.quotaRemaining <= 0}
                                            onClick={() => handleRegister(event)}
                                        >
                                            Daftar
                                        </Button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>

                    {presentedAvailableEvents.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-sand/60 bg-ivory-light growspace-glass-card px-6 py-10 text-center text-sm text-mocha">
                            Belum ada kajian lain yang bisa kamu daftarkan saat ini.
                        </div>
                    )}
                </section>

                {selected && (
                    <ConfirmationModal
                        registration={selected}
                        userName={userName}
                        onClose={() => setSelected(null)}
                    />
                )}
                    </div>
                </div>
            </div>
        </PesertaLayout>
    );
}

