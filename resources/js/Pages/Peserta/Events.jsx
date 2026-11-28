import { useMemo, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import { presentEvent, presentRegistration } from '../../Data/presenters';
import PesertaLayout from '../../Layouts/PesertaLayout';

const FILTERS = ['Semua', 'Akan Datang', 'Selesai'];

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
                className="w-full max-w-md rounded-3xl border border-sand/60 bg-ivory-light p-6 shadow-editorial"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E5ECE4] text-[#2F4A33]">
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
                    <Icon name="sparkles" className="mx-auto h-6 w-6 text-gold" />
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
    const { flash } = usePage().props;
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
        >
            <div className="space-y-8">
                {flash?.status && (
                    <div
                        role="status"
                        className="flex items-start gap-2 rounded-xl border border-[#B8CBB6] bg-[#E5ECE4] p-4 text-sm text-[#2F4A33]"
                    >
                        <Icon name="check-circle" className="mt-px h-4 w-4 shrink-0" />
                        <span>{flash.status}</span>
                    </div>
                )}

                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-3">
                        <Badge variant="gold">Kegiatan saya</Badge>
                        <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                            Perjalanan kegiatanmu
                        </h1>
                        <p className="text-sm text-mocha/85">
                            Simpan kartu konfirmasi kehadiran dan lihat kembali kegiatan yang
                            sudah kamu ikuti bersama komunitas.
                        </p>
                    </div>

                    <Button href="/events" variant="outline" size="sm">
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
                            className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                        >
                            <Badge variant={filter === item ? 'espresso' : 'sand'}>{item}</Badge>
                        </button>
                    ))}
                    <span className="ml-1 text-xs text-taupe">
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
                                className="flex flex-col rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant={event?.category === 'Kajian' ? 'gold' : 'sand'}>
                                            {event?.category ?? 'Kajian'}
                                        </Badge>
                                        <Badge variant={statusVariant}>
                                            {registration.status}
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
                                        <Icon name="calendar" className="mt-px h-4 w-4 shrink-0 text-gold" />
                                        {event?.date ?? '—'} · {event?.time ?? '—'}
                                    </p>
                                    <p className="flex items-start gap-2">
                                        <Icon name="map-pin" className="mt-px h-4 w-4 shrink-0 text-gold" />
                                        {event?.location ?? 'Lokasi belum diumumkan'}
                                    </p>
                                    <p className="flex items-start gap-2">
                                        <Icon name="user" className="mt-px h-4 w-4 shrink-0 text-gold" />
                                        {event?.speaker ?? 'Pembicara belum diumumkan'}
                                    </p>
                                </div>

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
                                                className="text-[#7A3229] hover:text-[#7A3229]"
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
                    <div className="rounded-2xl border border-dashed border-taupe/40 bg-ivory-light px-6 py-14 text-center text-sm text-mocha">
                        Belum ada kegiatan pada filter ini.
                    </div>
                )}

                <section className="space-y-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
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
                                className="flex flex-col rounded-2xl border border-sand/70 bg-ivory p-5"
                            >
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="gold">{event.category ?? 'Kajian'}</Badge>
                                    <Badge variant={event.quotaRemaining > 0 ? 'success' : 'danger'}>
                                        {event.quotaRemaining > 0
                                            ? `${event.quotaRemaining} kuota tersisa`
                                            : 'Kuota penuh'}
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
                                        <Icon name="calendar" className="mt-px h-4 w-4 shrink-0 text-gold" />
                                        {event.date} · {event.time}
                                    </p>
                                    <p className="flex items-start gap-2">
                                        <Icon name="map-pin" className="mt-px h-4 w-4 shrink-0 text-gold" />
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
                                    <Button
                                        type="button"
                                        variant="gold"
                                        size="sm"
                                        disabled={event.quotaRemaining <= 0}
                                        onClick={() => handleRegister(event)}
                                    >
                                        Daftar
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </div>

                    {presentedAvailableEvents.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-taupe/40 bg-ivory px-6 py-10 text-center text-sm text-mocha">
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
        </PesertaLayout>
    );
}
