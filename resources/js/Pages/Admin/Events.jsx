import { useEffect, useRef, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import CoverPlaceholder from '../../Components/Molecules/CoverPlaceholder';
import FormField from '../../Components/Molecules/FormField';
import Modal from '../../Components/Molecules/Modal';
import SearchBar from '../../Components/Molecules/SearchBar';
import {
    eventStatusLabel,
    formatRupiah,
    presentEvent,
    presentRegistration,
    rawDate,
    rawTime,
    storageUrl,
} from '../../Data/presenters';
import AdminLayout from '../../Layouts/AdminLayout';

const MAX_COVER_SIZE_BYTES = 5 * 1024 * 1024;
const COVER_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function coverFileError(file) {
    if (!file) {
        return '';
    }

    if (!COVER_MIME_TYPES.includes(file.type)) {
        return 'Format sampul harus JPG, PNG, atau WebP.';
    }

    if (file.size > MAX_COVER_SIZE_BYTES) {
        return 'Ukuran sampul maksimal 5 MB.';
    }

    return '';
}

const STATUS_FILTERS = [
    { value: '', label: 'Semua status' },
    { value: 'Terbuka', label: 'Terbuka' },
    { value: 'Hampir penuh', label: 'Hampir penuh' },
    { value: 'Kuota penuh', label: 'Kuota penuh' },
    { value: 'Selesai', label: 'Selesai' },
];

const STATUS_OPTIONS = [
    { value: 'upcoming', label: 'Terbuka' },
    { value: 'completed', label: 'Selesai' },
    { value: 'draft', label: 'Draf' },
];

const REGISTRATION_STATUS_OPTIONS = [
    { value: 'registered', label: 'Terdaftar' },
    { value: 'attended', label: 'Hadir' },
    { value: 'cancelled', label: 'Dibatalkan' },
];

const REGISTRATION_STATUS_VARIANTS = {
    registered: 'success',
    attended: 'gold',
    cancelled: 'danger',
};

const PAYMENT_STATUS_OPTIONS = [
    { value: 'Belum Bayar', label: 'Belum Bayar' },
    { value: 'Menunggu Verifikasi', label: 'Menunggu Verifikasi' },
    { value: 'Lunas', label: 'Lunas' },
];

const PAYMENT_STATUS_VARIANTS = {
    'Belum Bayar': 'warning',
    'Menunggu Verifikasi': 'gold',
    Lunas: 'success',
};

const STATUS_VARIANTS = {
    upcoming: 'success',
    completed: 'sand',
    draft: 'warning',
};

const EMPTY_FORM = {
    title: '',
    category: 'Kajian',
    event_date: '',
    start_time: '',
    end_time: '',
    location: '',
    speaker: '',
    quota: '30',
    biaya_pendaftaran: '0',
    summary: '',
    description: '',
    status: 'upcoming',
    cover_image: '',
};

function getQuotaDetails(event) {
    const registered = Math.max(
        0,
        Number(event.quota ?? 0) - Number(event.quotaRemaining ?? 0),
    );
    const percentage =
        Number(event.quota) > 0
            ? Math.min(100, Math.round((registered / Number(event.quota)) * 100))
            : 0;

    return { registered, percentage };
}

export default function Events({ events = [], categories = [], eventIncome = {} }) {
    const form = useForm({ ...EMPTY_FORM });
    const feeForm = useForm({ biaya_pendaftaran: '0' });
    const [query, setQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [editorOpen, setEditorOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [existingCover, setExistingCover] = useState(null);
    const [selectedEventId, setSelectedEventId] = useState(null);
    const [feeEditingEvent, setFeeEditingEvent] = useState(null);
    const [proofPreview, setProofPreview] = useState(null);
    const errorRef = useRef(null);
    const errorMessages = Object.values(form.errors).filter(Boolean);
    const errorKey = errorMessages.join('|');

    useEffect(() => {
        if (editorOpen && errorKey) {
            errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [editorOpen, errorKey]);

    const eventList = events.map((event) => presentEvent(event, null));
    const categoryFilters = [
        { value: '', label: 'Semua kategori' },
        ...categories.map((category) => ({ value: category, label: category })),
    ];
    const categoryOptions = categoryFilters.slice(1);

    const filteredEvents = eventList.filter((event) => {
        const needle = query.trim().toLowerCase();
        const matchesQuery =
            !needle ||
            [event.title, event.location, event.speaker]
                .join(' ')
                .toLowerCase()
                .includes(needle);
        const matchesCategory = !categoryFilter || event.category === categoryFilter;
        const matchesStatus = !statusFilter || event.status === statusFilter;

        return matchesQuery && matchesCategory && matchesStatus;
    });

    const selectedEvent = eventList.find((event) => event.id === selectedEventId) ?? null;
    const registrants =
        selectedEvent?.registrations?.map((registration) =>
            presentRegistration(registration, selectedEvent),
        ) ?? [];
    const openCount = eventList.filter((event) => event.status === 'Terbuka').length;
    const fullCount = eventList.filter((event) => event.status === 'Kuota penuh').length;
    const coverPreview =
        typeof form.data.cover_image === 'string' && form.data.cover_image
            ? storageUrl(form.data.cover_image)
            : existingCover;

    const resetFilters = () => {
        setQuery('');
        setCategoryFilter('');
        setStatusFilter('');
    };

    const openCreateEditor = () => {
        setEditingId(null);
        setExistingCover(null);
        form.reset();
        form.clearErrors();
        setEditorOpen(true);
    };

    const openEditEditor = (event) => {
        const rawEvent = events.find((item) => item.id === event.id) ?? event;

        setEditingId(rawEvent.id);
        setExistingCover(rawEvent.cover_image_url ?? storageUrl(rawEvent.cover_image));
        form.setData({
            title: rawEvent.title ?? '',
            category: rawEvent.category ?? 'Kajian',
            event_date: rawDate(rawEvent.event_date),
            start_time: rawTime(rawEvent.start_time),
            end_time: rawTime(rawEvent.end_time),
            location: rawEvent.location ?? '',
            speaker: rawEvent.speaker ?? '',
            quota: String(rawEvent.quota ?? ''),
            biaya_pendaftaran: String(rawEvent.biaya_pendaftaran ?? rawEvent.biayaPendaftaran ?? 0),
            summary: rawEvent.summary ?? '',
            description: rawEvent.description ?? '',
            status: rawEvent.status ?? 'upcoming',
            cover_image: '',
        });
        form.clearErrors();
        setEditorOpen(true);
    };

    const updateField = (field) => (changeEvent) => {
        form.setData(field, changeEvent.target.value);
    };

    const handleCoverChange = (changeEvent) => {
        const file = changeEvent.target.files?.[0] ?? null;
        const error = coverFileError(file);

        form.setData('cover_image', file);

        if (error) {
            form.setError('cover_image', error);
        } else {
            form.clearErrors('cover_image');
        }
    };

    const transformPayload = (data, withMethod = false) => {
        const payload = { ...data };

        if (!(payload.cover_image instanceof File)) {
            delete payload.cover_image;
        }

        if (withMethod) {
            payload._method = 'put';
        }

        return payload;
    };

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        if (form.processing) {
            return;
        }

        const coverError = coverFileError(form.data.cover_image);
        if (coverError) {
            form.setError('cover_image', coverError);
            return;
        }

        if (editingId) {
            form.transform((data) => transformPayload(data, true));
            form.post(`/admin/events/${editingId}`, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setEditorOpen(false),
            });

            return;
        }

        form.transform((data) => transformPayload(data));
        form.post('/admin/events', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setEditorOpen(false);
                form.reset();
            },
        });
    };

    const handleDelete = (event) => {
        if (!window.confirm(`Hapus kegiatan "${event.title}"?`)) {
            return;
        }

        router.delete(`/admin/events/${event.id}`, { preserveScroll: true });
    };

    const handleRegistrationStatusChange = (registration, changeEvent) => {
        router.patch(
            `/admin/events/${selectedEvent.id}/registrations/${registration.id}`,
            { status: changeEvent.target.value },
            { preserveScroll: true },
        );
    };

    const handleRegistrationPaymentChange = (registration, changeEvent) => {
        router.patch(
            `/admin/events/${selectedEvent.id}/registrations/${registration.id}/payment`,
            { status_pembayaran: changeEvent.target.value },
            { preserveScroll: true },
        );
    };

    const openFeeEditor = (event) => {
        feeForm.setData('biaya_pendaftaran', String(event.biayaPendaftaran ?? event.biaya_pendaftaran ?? 0));
        feeForm.clearErrors();
        setFeeEditingEvent(event);
    };

    const submitFee = (submitEvent) => {
        submitEvent.preventDefault();

        if (!feeEditingEvent || feeForm.processing) {
            return;
        }

        feeForm.patch(`/admin/events/${feeEditingEvent.id}/biaya`, {
            preserveScroll: true,
            onSuccess: () => setFeeEditingEvent(null),
        });
    };

    return (
        <AdminLayout
            title="Manajemen Kegiatan | GrowSpace"
            activePath="/admin/events"
            fluid
        >
            <div className="relative isolate w-full bg-[url('/images/kegiatan.jpg')] bg-cover bg-center bg-fixed bg-no-repeat">
                <div className="pointer-events-none absolute inset-0 bg-[#231712]/70" aria-hidden="true" />
                <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">
                    <div className="space-y-8">
                        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div className="space-y-3">
                                <Badge variant="gold">Kegiatan &amp; kajian</Badge>
                                <h1 className="font-serif text-3xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-4xl">
                                    Manajemen Kegiatan
                                </h1>
                                <p className="text-sm text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                                    Atur jadwal kajian, pantau kuota, dan lihat siapa saja yang
                                    mendaftar pada setiap kegiatan.
                                </p>
                            </div>

                            <Button variant="gold" size="sm" onClick={openCreateEditor}>
                                <Icon name="plus" className="h-3.5 w-3.5" />
                                Tambah kegiatan
                            </Button>
                        </header>

                <section className="grid gap-4 sm:grid-cols-3">
                    {[
                        { label: 'Total kegiatan', value: eventList.length, icon: 'calendar' },
                        { label: 'Kuota terbuka', value: openCount, icon: 'check-circle' },
                        { label: 'Kuota penuh', value: fullCount, icon: 'users' },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-sand/60 bg-ivory-light growspace-glass-card p-5 shadow-card"
                        >
                            <div>
                                <p className="text-xs text-taupe">{item.label}</p>
                                <p className="mt-1 font-serif text-3xl text-espresso">
                                    {item.value}
                                </p>
                            </div>
                            <Icon name={item.icon} className="h-6 w-6 text-taupe" />
                        </div>
                    ))}
                </section>

                <section className="space-y-4 rounded-3xl border border-sand/60 bg-[#FAF7F2] p-6 shadow-card sm:p-8">
                    <div className="space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">Keuangan Kegiatan</p>
                        <h2 className="font-serif text-2xl font-semibold text-espresso">Ringkasan Keuangan Kegiatan</h2>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-gold/40 bg-gold/10 p-5">
                            <p className="text-xs text-taupe">Total Pemasukan Lunas</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {formatRupiah(eventIncome.total_paid ?? 0)}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">{eventIncome.paid_count ?? 0} pendaftar lunas</p>
                        </div>
                        <div className="rounded-2xl border border-sand/70 bg-ivory p-5">
                            <p className="text-xs text-taupe">Menunggu Verifikasi / Belum Bayar</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {formatRupiah(eventIncome.total_pending ?? 0)}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">{eventIncome.pending_count ?? 0} pendaftar belum lunas</p>
                        </div>
                        <div className="rounded-2xl border border-sand/70 bg-ivory p-5">
                            <p className="text-xs text-taupe">Total Pendaftar Berbayar / Transaksi</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {eventIncome.total_transactions ?? 0}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">Transaksi berbayar tercatat</p>
                        </div>
                    </div>
                </section>

                <section className="space-y-5 rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
                    <SearchBar
                        id="admin-event-search"
                        value={query}
                        onValueChange={setQuery}
                        onReset={resetFilters}
                        placeholder="Cari nama kegiatan, lokasi, atau pemateri..."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-event-category-filter"
                            name="categoryFilter"
                            label="Filter kategori"
                            as="select"
                            options={categoryFilters}
                            value={categoryFilter}
                            onChange={(changeEvent) => setCategoryFilter(changeEvent.target.value)}
                        />
                        <FormField
                            id="admin-event-status-filter"
                            name="statusFilter"
                            label="Filter status"
                            as="select"
                            options={STATUS_FILTERS}
                            value={statusFilter}
                            onChange={(changeEvent) => setStatusFilter(changeEvent.target.value)}
                        />
                    </div>
                </section>

                <section className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-serif text-2xl font-semibold text-[#F7EFE5]">
                            Daftar kegiatan
                        </h2>
                        <span className="text-xs text-[#E5D3B3]/90">
                            {filteredEvents.length} dari {eventList.length} kegiatan
                        </span>
                    </div>

                    {filteredEvents.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-sand/60 bg-ivory-light growspace-glass-card p-10 text-center text-sm text-taupe">
                            Tidak ada kegiatan yang cocok dengan pencarian ini.
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filteredEvents.map((event) => {
                                const quota = getQuotaDetails(event);
                                const statusLabel =
                                    event.rawStatus === 'draft'
                                        ? 'Draf'
                                        : eventStatusLabel(event);

                                return (
                                    <article
                                        key={event.id}
                                        className="flex h-full flex-col overflow-hidden rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card shadow-card"
                                    >
                                        <div className="aspect-[16/10] w-full overflow-hidden border-b border-sand/40 bg-sand/30">
                                            {event.cover_image_url ? (
                                                <img
                                                    src={event.cover_image_url}
                                                    alt={event.title}
                                                    className="h-full w-full object-cover object-center"
                                                />
                                            ) : (
                                                <CoverPlaceholder
                                                    label={event.category}
                                                    icon="sparkles"
                                                />
                                            )}
                                        </div>

                                        <div className="flex flex-1 flex-col gap-4 p-5">
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div className="min-w-0 space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <Badge variant="ivory">
                                                            {event.category}
                                                        </Badge>
                                                        <Badge
                                                            variant={
                                                                STATUS_VARIANTS[event.rawStatus] ??
                                                                'sand'
                                                            }
                                                        >
                                                            {statusLabel}
                                                        </Badge>
                                                    </div>
                                                    <h3 className="font-serif text-lg font-semibold leading-snug text-espresso">
                                                        {event.title}
                                                    </h3>
                                                </div>
                                                <span className="text-[11px] text-taupe">
                                                    #{event.slug}
                                                </span>
                                            </div>
                                            <Badge variant={event.isPaid ? 'gold' : 'success'}>
                                                Biaya Pendaftaran: {event.biayaLabel ?? formatRupiah(event.biayaPendaftaran ?? event.biaya_pendaftaran ?? 0)}
                                            </Badge>

                                            <div className="space-y-2 text-xs text-mocha/85">
                                                <p className="flex items-center gap-2">
                                                    <Icon
                                                        name="calendar"
                                                        className="h-4 w-4 text-mocha"
                                                    />
                                                    {event.date} · {event.time}
                                                </p>
                                                <p className="flex items-center gap-2">
                                                    <Icon
                                                        name="map-pin"
                                                        className="h-4 w-4 text-mocha"
                                                    />
                                                    {event.location}
                                                </p>
                                                <p className="flex items-center gap-2">
                                                    <Icon
                                                        name="user"
                                                        className="h-4 w-4 text-mocha"
                                                    />
                                                    {event.speaker}
                                                </p>
                                            </div>

                                            <div className="mt-auto space-y-4">
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="text-mocha/80">
                                                            Kuota terisi
                                                        </span>
                                                        <span className="font-medium text-espresso">
                                                            {quota.registered}/{event.quota} peserta
                                                        </span>
                                                    </div>
                                                    <div className="h-2 w-full overflow-hidden rounded-full bg-sand/50">
                                                        <div
                                                            className="h-full rounded-full bg-gold"
                                                            style={{ width: `${quota.percentage}%` }}
                                                        />
                                                    </div>
                                                    <p className="text-[11px] text-taupe">
                                                        {event.quotaRemaining} kursi tersedia
                                                    </p>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 border-t border-sand/70 pt-4">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="px-2.5! py-1.5! text-xs!"
                                                        onClick={() => setSelectedEventId(event.id)}
                                                    >
                                                        <Icon name="eye" className="h-3.5 w-3.5" />
                                                        Lihat pendaftar
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="px-2.5! py-1.5! text-xs!"
                                                        onClick={() => openFeeEditor(event)}
                                                    >
                                                        <Icon name="pencil" className="h-3.5 w-3.5" />
                                                        Atur Biaya
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="px-2.5! py-1.5! text-xs!"
                                                        onClick={() => openEditEditor(event)}
                                                    >
                                                        <Icon name="pencil" className="h-3.5 w-3.5" />
                                                        Sunting
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="px-2.5! py-1.5! text-xs! text-mocha hover:bg-sand"
                                                        onClick={() => handleDelete(event)}
                                                    >
                                                        <Icon
                                                            name="x-circle"
                                                            className="h-3.5 w-3.5"
                                                        />
                                                        Hapus
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>
                    </div>
                </div>
            </div>

            <Modal
                open={Boolean(selectedEvent)}
                onClose={() => setSelectedEventId(null)}
                title="Daftar pendaftar"
                subtitle={selectedEvent?.title}
                size="lg"
                footer={
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedEventId(null)}
                    >
                        Tutup
                    </Button>
                }
            >
                {registrants.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-sand/60 p-8 text-center text-sm text-taupe">
                        Belum ada pendaftar untuk kegiatan ini.
                    </div>
                ) : (
                    <div className="space-y-3">
                        <p className="text-xs text-mocha/80">
                            {registrants.length} pendaftar terdata pada kegiatan ini.
                        </p>
                        {registrants.map((registration) => (
                            <div
                                key={registration.id}
                                className="rounded-2xl border border-sand/70 bg-ivory-light growspace-glass-card px-4 py-3"
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex min-w-0 items-center gap-3">
                                    <Avatar
                                        name={registration.member?.name ?? 'Anggota'}
                                        size="sm"
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-espresso">
                                            {registration.member?.name ?? 'Anggota'}
                                        </p>
                                        <p className="truncate text-xs text-taupe">
                                            {registration.member?.district ?? '-'} ·{' '}
                                            {registration.registrationCode}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-2">
                                    <Badge
                                        variant={
                                            REGISTRATION_STATUS_VARIANTS[registration.rawStatus] ??
                                            'sand'
                                        }
                                    >
                                        {registration.status}
                                    </Badge>
                                    <FormField
                                        id={`admin-registration-status-${registration.id}`}
                                        name={`registration_status_${registration.id}`}
                                        as="select"
                                        options={REGISTRATION_STATUS_OPTIONS}
                                        value={registration.rawStatus}
                                        onChange={(changeEvent) =>
                                            handleRegistrationStatusChange(
                                                registration,
                                                changeEvent,
                                            )
                                        }
                                        className="w-40"
                                    />
                                    <span className="text-[10px] text-taupe">
                                        {registration.registeredAt}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-3 grid gap-2 rounded-2xl border border-sand/60 bg-sand/30 p-3 text-xs text-mocha sm:grid-cols-2">
                                <p>
                                    <span className="font-semibold text-espresso">Biaya & Metode Bayar:</span>{' '}
                                    {formatRupiah(registration.nominalBayar ?? 0)} · {registration.metodePembayaran ?? 'Tunai saat Kegiatan'}
                                </p>
                                <div className="flex flex-wrap items-center justify-end gap-2">
                                    <Badge variant={PAYMENT_STATUS_VARIANTS[registration.statusPembayaran ?? 'Belum Bayar'] ?? 'warning'}>
                                        {registration.statusPembayaran ?? 'Belum Bayar'}
                                    </Badge>
                                    {registration.buktiPembayaranUrl && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setProofPreview(registration.buktiPembayaranUrl)}
                                        >
                                            Lihat Bukti
                                        </Button>
                                    )}
                                </div>
                                <div className="sm:col-span-2">
                                    <FormField
                                        id={`admin-registration-payment-${registration.id}`}
                                        name={`registration_payment_${registration.id}`}
                                        as="select"
                                        label="Status pembayaran"
                                        options={PAYMENT_STATUS_OPTIONS}
                                        value={registration.statusPembayaran ?? 'Belum Bayar'}
                                        onChange={(changeEvent) =>
                                            handleRegistrationPaymentChange(
                                                registration,
                                                changeEvent,
                                            )
                                        }
                                    />
                                </div>
                            </div>
                            </div>
                        ))}
                    </div>
                )}
            </Modal>

            <Modal
                open={Boolean(feeEditingEvent)}
                onClose={() => setFeeEditingEvent(null)}
                title="Atur Biaya"
                subtitle={feeEditingEvent?.title}
                size="sm"
                footer={
                    <div className="flex flex-wrap justify-end gap-3">
                        <Button variant="ghost" size="sm" onClick={() => setFeeEditingEvent(null)}>
                            Batal
                        </Button>
                        <Button type="submit" form="admin-event-fee-form" variant="gold" size="sm" disabled={feeForm.processing}>
                            {feeForm.processing ? 'Menyimpan...' : 'Simpan biaya'}
                        </Button>
                    </div>
                }
            >
                <form id="admin-event-fee-form" onSubmit={submitFee} className="space-y-4" noValidate>
                    <FormField
                        id="admin-event-fee-amount"
                        name="biaya_pendaftaran"
                        label="Biaya Pendaftaran (Rp)"
                        type="number"
                        min="0"
                        placeholder="0"
                        required
                        helper="Isi 0 jika kegiatan gratis"
                        value={feeForm.data.biaya_pendaftaran}
                        onChange={(changeEvent) => feeForm.setData('biaya_pendaftaran', changeEvent.target.value)}
                        error={feeForm.errors.biaya_pendaftaran}
                    />
                    <p className="text-xs text-taupe">
                        Saat ini: {feeEditingEvent?.biayaLabel ?? formatRupiah(feeEditingEvent?.biayaPendaftaran ?? 0)}
                    </p>
                </form>
            </Modal>

            <Modal
                open={Boolean(proofPreview)}
                onClose={() => setProofPreview(null)}
                title="Bukti Pembayaran"
                size="md"
                footer={
                    <Button variant="secondary" size="sm" onClick={() => setProofPreview(null)}>
                        Tutup
                    </Button>
                }
            >
                {proofPreview && (
                    <img
                        src={proofPreview}
                        alt="Bukti pembayaran pendaftar"
                        className="mx-auto max-h-[60vh] w-full rounded-2xl border border-sand/60 bg-sand/30 object-contain"
                    />
                )}
            </Modal>

            <Modal
                open={editorOpen}
                onClose={() => setEditorOpen(false)}
                title={editingId ? 'Sunting kegiatan' : 'Tambah kegiatan'}
                subtitle="Perubahan akan disimpan pada data komunitas."
                size="lg"
                footer={
                    <div className="w-full space-y-3">
                        {errorMessages.length > 0 && (
                            <div
                                ref={errorRef}
                                role="alert"
                                className="rounded-xl border border-sand/60 bg-ivory-light growspace-glass-card px-4 py-3 text-xs text-mocha"
                            >
                                <p className="font-semibold">Periksa kembali isian berikut:</p>
                                <ul className="mt-1 list-inside list-disc space-y-0.5">
                                    {errorMessages.map((message, index) => (
                                        <li key={`${message}-${index}`}>{message}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        <div className="flex flex-wrap justify-end gap-3">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditorOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                form="admin-event-form"
                                variant="gold"
                                size="sm"
                                disabled={form.processing}
                            >
                                {editingId ? 'Simpan perubahan' : 'Tambah kegiatan'}
                            </Button>
                        </div>
                    </div>
                }
            >
                <form
                    id="admin-event-form"
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                >
                    <FormField
                        id="admin-event-title"
                        name="title"
                        label="Nama kegiatan"
                        required
                        placeholder="Misalnya: Kajian Sakinah Bulanan"
                        value={form.data.title}
                        onChange={updateField('title')}
                        error={form.errors.title}
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-event-category"
                            name="category"
                            label="Kategori"
                            as="select"
                            options={categoryOptions}
                            value={form.data.category}
                            onChange={updateField('category')}
                            error={form.errors.category}
                        />
                        <FormField
                            id="admin-event-status"
                            name="status"
                            label="Status pendaftaran"
                            as="select"
                            options={STATUS_OPTIONS}
                            value={form.data.status}
                            onChange={updateField('status')}
                            error={form.errors.status}
                        />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-event-date"
                            name="event_date"
                            label="Tanggal"
                            type="date"
                            required
                            value={form.data.event_date}
                            onChange={updateField('event_date')}
                            error={form.errors.event_date}
                        />
                        <FormField
                            id="admin-event-start-time"
                            name="start_time"
                            label="Jam mulai"
                            type="time"
                            required
                            value={form.data.start_time}
                            onChange={updateField('start_time')}
                            error={form.errors.start_time}
                        />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-event-end-time"
                            name="end_time"
                            label="Jam selesai"
                            type="time"
                            required
                            value={form.data.end_time}
                            onChange={updateField('end_time')}
                            error={form.errors.end_time}
                        />
                        <FormField
                            id="admin-event-quota"
                            name="quota"
                            label="Kuota peserta"
                            type="number"
                            min="1"
                            required
                            value={form.data.quota}
                            onChange={updateField('quota')}
                            error={form.errors.quota}
                        />
                    </div>

                    <FormField
                        id="admin-event-biaya-pendaftaran"
                        name="biaya_pendaftaran"
                        label="Biaya Pendaftaran (Rp)"
                        type="number"
                        min="0"
                        placeholder="0"
                        helper="Isi 0 jika kegiatan gratis"
                        value={form.data.biaya_pendaftaran}
                        onChange={updateField('biaya_pendaftaran')}
                        error={form.errors.biaya_pendaftaran}
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-event-location"
                            name="location"
                            label="Lokasi"
                            required
                            placeholder="Aula GrowSpace, Jambi"
                            value={form.data.location}
                            onChange={updateField('location')}
                            error={form.errors.location}
                        />
                        <FormField
                            id="admin-event-speaker"
                            name="speaker"
                            label="Pemateri"
                            placeholder="Ustazah Hanniyah Rahma"
                            value={form.data.speaker}
                            onChange={updateField('speaker')}
                            error={form.errors.speaker}
                        />
                    </div>

                    <FormField
                        id="admin-event-summary"
                        name="summary"
                        label="Ringkasan kegiatan"
                        as="textarea"
                        rows={4}
                        required
                        placeholder="Cerita singkat tentang kegiatan ini..."
                        value={form.data.summary}
                        onChange={updateField('summary')}
                        error={form.errors.summary}
                    />

                    <FormField
                        id="admin-event-description"
                        name="description"
                        label="Deskripsi lengkap"
                        as="textarea"
                        rows={5}
                        required
                        placeholder="Jelaskan rangkaian kegiatan dan manfaatnya..."
                        value={form.data.description}
                        onChange={updateField('description')}
                        error={form.errors.description}
                    />

                    <div className="space-y-3">
                        <FormField
                            key={`event-cover-${editingId ?? 'create'}-${editorOpen}`}
                            id="admin-event-cover"
                            name="cover_image"
                            label="Sampul kegiatan"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            helper="Opsional: JPG, JPEG, PNG, atau WebP, maksimal 5 MB."
                            onChange={handleCoverChange}
                            error={form.errors.cover_image}
                        />
                        {coverPreview && (
                            <div className="space-y-2">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-taupe">
                                    Sampul saat ini
                                </p>
                                <img
                                    src={coverPreview}
                                    alt="Pratinjau sampul kegiatan"
                                    className="h-32 w-full rounded-xl border border-sand/40 bg-sand/30 object-cover"
                                />
                            </div>
                        )}
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}

