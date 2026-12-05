import Badge from '../../../Components/Atoms/Badge';
import Button from '../../../Components/Atoms/Button';
import Icon from '../../../Components/Atoms/Icon';
import { formatRupiah, presentEvent } from '../../../Data/presenters';
import AdminLayout from '../../../Layouts/AdminLayout';

const HERO_BADGE_CLASSES = 'border-ivory/25! bg-ivory/15! text-[#FAF0D7]! backdrop-blur-xs';

const CARD_CLASSES =
    'rounded-2xl border border-[#D5C2AA]/85 bg-[#FAF7F2]/92 p-5 shadow-card backdrop-blur-md';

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

function DetailItem({ icon, label, value }) {
    return (
        <div className={`${CARD_CLASSES} flex items-start gap-3`}>
            <Icon name={icon} className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7637]" />
            <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                    {label}
                </p>
                <p className="mt-1 break-words text-sm font-medium text-espresso">{value}</p>
            </div>
        </div>
    );
}

export default function Show({ event }) {
    const presented = presentEvent(event);

    if (! presented) {
        return (
            <AdminLayout title="Kegiatan tidak ditemukan" activePath="/admin/events" className="bg-transparent">
                <div className={`${CARD_CLASSES} mx-auto max-w-2xl space-y-4 p-10 text-center`}>
                    <h1 className="font-serif text-3xl font-semibold text-espresso">
                        Kegiatan tidak ditemukan
                    </h1>
                    <Button href="/admin/events" variant="gold" size="sm">
                        Kembali ke daftar kegiatan
                    </Button>
                </div>
            </AdminLayout>
        );
    }

    const statusLabel = EVENT_STATUS_LABELS[event.status] ?? 'Draf';
    const statusVariant = EVENT_STATUS_VARIANTS[event.status] ?? 'warning';
    const quota = Number(event.quota ?? 0);
    const registeredCount = (event.registrations ?? []).filter(
        (registration) => registration.status !== 'cancelled',
    ).length;
    const registrationOpen = event.status === 'upcoming' && registeredCount < quota;
    const quotaPercent = quota > 0 ? Math.min(100, Math.round((registeredCount / quota) * 100)) : 0;
    const descriptionParagraphs = (presented.description || presented.summary || '')
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    return (
        <AdminLayout
            title={`${presented.title} | Admin GrowSpace`}
            activePath="/admin/events"
            className="bg-transparent space-y-8 pb-16"
        >
            {presented.cover_image_url ? (
                <section className="relative overflow-hidden rounded-3xl border border-sand/60 shadow-card">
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
                                <Badge variant="sand" className={HERO_BADGE_CLASSES}>
                                    {presented.category}
                                </Badge>
                                <Badge variant={statusVariant} className={HERO_BADGE_CLASSES}>
                                    {statusLabel}
                                </Badge>
                            </div>

                            <h1 className="font-serif text-4xl font-semibold leading-tight text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-5xl">
                                {presented.title}
                            </h1>

                            <p className="max-w-2xl text-sm leading-relaxed text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)] sm:text-base">
                                {presented.summary || 'Belum ada ringkasan untuk kegiatan ini.'}
                            </p>
                        </div>
                    </div>
                </section>
            ) : (
                <section className="relative overflow-hidden rounded-3xl border border-sand/60 bg-linear-to-br from-ivory-light via-ivory to-sand/40 px-6 py-14 shadow-card sm:px-12">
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
                            <Badge variant={statusVariant}>{statusLabel}</Badge>
                        </div>

                        <h1 className="font-serif text-4xl font-semibold leading-tight text-espresso sm:text-5xl">
                            {presented.title}
                        </h1>

                        <p className="max-w-2xl text-sm leading-relaxed text-mocha/85 sm:text-base">
                            {presented.summary || 'Belum ada ringkasan untuk kegiatan ini.'}
                        </p>
                    </div>
                </section>
            )}

            <div className="flex flex-wrap gap-3">
                <Button href="/admin/dashboard" variant="outline" size="sm">
                    <Icon name="arrow-left" className="h-3.5 w-3.5" />
                    Kembali ke Beranda
                </Button>
                <Button href="/admin/events" variant="gold" size="sm">
                    <Icon name="calendar" className="h-3.5 w-3.5" />
                    Edit Kegiatan
                </Button>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
                <div className="space-y-8">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <DetailItem icon="calendar" label="Tanggal" value={presented.date} />
                        <DetailItem icon="clock" label="Waktu" value={presented.time} />
                        <DetailItem icon="map-pin" label="Tempat" value={presented.location} />
                        <DetailItem icon="user" label="Pemateri" value={presented.speaker} />
                        <DetailItem
                            icon="clipboard"
                            label="Biaya Pendaftaran"
                            value={event.biayaLabel ?? presented.biayaLabel ?? formatRupiah(event.biaya_pendaftaran ?? presented.biayaPendaftaran ?? 0)}
                        />
                    </div>

                    <section className={CARD_CLASSES}>
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            Tentang kegiatan
                        </h2>
                        <div className="mt-4 space-y-3 text-sm leading-7 text-mocha/90">
                            {descriptionParagraphs.length > 0 ? (
                                descriptionParagraphs.map((paragraph, index) => (
                                    <p key={index}>{paragraph}</p>
                                ))
                            ) : (
                                <p>Belum ada deskripsi rinci untuk kegiatan ini.</p>
                            )}
                        </div>
                    </section>

                    <section className={CARD_CLASSES}>
                        <h3 className="font-serif text-xl font-semibold text-espresso">
                            Yang akan dibawa pulang
                        </h3>
                        <ul className="mt-4 space-y-2 text-sm text-mocha/90">
                            <li className="flex items-center gap-2">
                                <Icon name="check-circle" className="h-4 w-4 shrink-0 text-[#9A7637]" />
                                Perspektif baru yang bisa langsung dipraktikkan.
                            </li>
                            <li className="flex items-center gap-2">
                                <Icon name="check-circle" className="h-4 w-4 shrink-0 text-[#9A7637]" />
                                Ruang aman untuk bertanya dan berbagi pengalaman.
                            </li>
                            <li className="flex items-center gap-2">
                                <Icon name="check-circle" className="h-4 w-4 shrink-0 text-[#9A7637]" />
                                Koneksi dengan keluarga Muslimah di sekitarmu.
                            </li>
                        </ul>
                    </section>
                </div>

                <aside className={`${CARD_CLASSES} h-fit lg:sticky lg:top-24`}>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                        Status Penyelenggaraan &amp; Kuota
                    </p>
                    <h2 className="mt-2 font-serif text-2xl font-semibold text-espresso">
                        {registeredCount} / {quota} Peserta Terdaftar
                    </h2>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <Badge variant={registrationOpen ? 'success' : 'warning'}>
                            {registrationOpen ? 'Terbuka' : 'Ditutup'}
                        </Badge>
                        <span className="text-xs text-taupe">{statusLabel}</span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-sand/40">
                        <div
                            className="h-full rounded-full bg-[#C8A86B] transition-all"
                            style={{ width: `${quotaPercent}%` }}
                        />
                    </div>
                    <p className="mt-2 text-[11px] text-taupe">
                        {Math.max(0, quota - registeredCount)} kuota tersisa dari total {quota} kursi.
                    </p>

                    <Button href="/admin/events" variant="gold" size="md" className="mt-6 w-full">
                        <Icon name="users" className="h-4 w-4" />
                        Kelola Daftar Kegiatan &amp; Peserta
                    </Button>
                </aside>
            </div>
        </AdminLayout>
    );
}
