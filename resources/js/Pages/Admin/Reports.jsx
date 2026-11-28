import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import { formatMonthYear, presentRegistration } from '../../Data/presenters';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Reports({
    registrations = [],
    periods = [],
    period = '',
    statusCounts = {},
    districtCounts = {},
    eventCounts = {},
    summary = {},
}) {
    const flash = usePage().props.flash;
    const [selectedPeriod, setSelectedPeriod] = useState(period);
    const [notice, setNotice] = useState('');

    const PERIOD_OPTIONS = [
        { value: '', label: 'Semua periode' },
        ...periods.map((item) => ({
            value: item,
            label: formatMonthYear(`${item}-01`),
        })),
    ];

    const presentedRegistrations = registrations.map((registration) =>
        presentRegistration(registration),
    );
    const eventTitles = Object.fromEntries(
        presentedRegistrations.map((registration) => [
            registration.event_id,
            registration.eventTitle,
        ]),
    );
    const districtEntries = Object.entries(districtCounts).sort(
        (first, second) => second[1] - first[1],
    );
    const eventEntries = Object.entries(eventCounts).sort(
        (first, second) => second[1] - first[1],
    );
    const totalMembers = Object.values(districtCounts).reduce(
        (total, count) => total + Number(count),
        0,
    );
    const maxDistrictCount = Math.max(...districtEntries.map((entry) => entry[1]), 1);
    const maxEventCount = Math.max(...eventEntries.map((entry) => entry[1]), 1);

    const handlePeriodChange = (changeEvent) => {
        const nextPeriod = changeEvent.target.value;

        setSelectedPeriod(nextPeriod);
        router.get(
            '/admin/reports',
            { period: nextPeriod },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const downloadSummary = () => {
        const rows = [
            ['Anggota', 'Kegiatan', 'Kode', 'Tanggal', 'Status'],
            ...presentedRegistrations.map((registration) => [
                registration.member?.name ?? 'Anggota',
                registration.eventTitle,
                registration.registrationCode,
                registration.registeredAt,
                registration.status,
            ]),
        ];
        const csv = rows
            .map((row) =>
                row
                    .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
                    .join(','),
            )
            .join('\r\n');
        const url = URL.createObjectURL(
            new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }),
        );
        const link = document.createElement('a');

        link.href = url;
        link.download = `laporan-pendaftaran${period ? `-${period}` : ''}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        setNotice('Ringkasan laporan berhasil diunduh.');
    };

    const displayedNotice = flash?.status || notice;

    return (
        <AdminLayout
            title="Laporan Komunitas | GrowSpace"
            activePath="/admin/reports"
        >
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-3">
                        <Badge variant="gold">Laporan</Badge>
                        <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                            Laporan Komunitas
                        </h1>
                        <p className="text-sm text-mocha/85">
                            Ringkasan pendaftaran, keaktifan anggota, dan sebaran domisili
                            untuk membantu evaluasi kegiatan.
                        </p>
                    </div>

                    <Button variant="outline" size="sm" onClick={downloadSummary}>
                        <Icon name="file-text" className="h-3.5 w-3.5" />
                        Unduh ringkasan
                    </Button>
                </header>

                {displayedNotice && (
                    <div
                        role="status"
                        className="flex items-start gap-2 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
                    >
                        <Icon name="check-circle" className="mt-px h-4 w-4 shrink-0" />
                        <span>{displayedNotice}</span>
                    </div>
                )}

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: 'Pendaftaran',
                            value: registrations.length,
                            icon: 'clipboard',
                        },
                        {
                            label: 'Terdaftar',
                            value: statusCounts.Terdaftar ?? 0,
                            icon: 'check-circle',
                        },
                        {
                            label: 'Dibatalkan',
                            value: statusCounts.Dibatalkan ?? 0,
                            icon: 'x-circle',
                        },
                        {
                            label: 'Hadir',
                            value: statusCounts.Hadir ?? 0,
                            icon: 'users',
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-taupe/25 bg-ivory-light p-5 shadow-card"
                        >
                            <div>
                                <p className="text-xs text-taupe">{item.label}</p>
                                <p className="mt-1 font-serif text-3xl text-espresso">
                                    {item.value}
                                </p>
                            </div>
                            <Icon name={item.icon} className="h-6 w-6 text-gold" />
                        </div>
                    ))}
                </section>

                <section className="rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                    <FormField
                        id="admin-report-period"
                        name="period"
                        label="Periode laporan"
                        as="select"
                        options={PERIOD_OPTIONS}
                        value={selectedPeriod}
                        onChange={handlePeriodChange}
                        className="sm:max-w-xs"
                    />

                    <div className="mt-6 overflow-x-auto rounded-2xl border border-sand/70 bg-ivory">
                        <table className="w-full min-w-[640px] text-left text-sm">
                            <thead className="border-b border-sand/70 bg-sand/30 text-[11px] uppercase tracking-[0.1em] text-taupe">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Anggota</th>
                                    <th className="px-4 py-3 font-medium">Kegiatan</th>
                                    <th className="px-4 py-3 font-medium">Kode</th>
                                    <th className="px-4 py-3 font-medium">Tanggal</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-sand/70">
                                {presentedRegistrations.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-10 text-center text-sm text-taupe"
                                        >
                                            Tidak ada pendaftaran pada periode ini.
                                        </td>
                                    </tr>
                                ) : (
                                    presentedRegistrations.map((registration) => (
                                        <tr key={registration.id}>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <Avatar
                                                        name={
                                                            registration.member?.name ??
                                                            'Anggota'
                                                        }
                                                        size="sm"
                                                    />
                                                    <span className="text-espresso">
                                                        {registration.member?.name ?? 'Anggota'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-mocha/85">
                                                {registration.eventTitle}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-taupe">
                                                {registration.registrationCode}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-taupe">
                                                {registration.registeredAt}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge
                                                    variant={
                                                        registration.rawStatus === 'cancelled'
                                                            ? 'danger'
                                                            : 'success'
                                                    }
                                                >
                                                    {registration.status}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            Kegiatan terpopuler
                        </h2>
                        <p className="mt-1 text-sm text-mocha/80">
                            Jumlah pendaftaran pada periode yang dipilih.
                        </p>

                        <div className="mt-6 space-y-5">
                            {eventEntries.length === 0 ? (
                                <p className="text-sm text-taupe">
                                    Belum ada data pendaftaran pada periode ini.
                                </p>
                            ) : (
                                eventEntries.map(([eventId, count]) => (
                                    <div key={eventId} className="space-y-2">
                                        <div className="flex items-center justify-between gap-3 text-xs">
                                            <span className="min-w-0 truncate text-mocha/85">
                                                {eventTitles[eventId] ?? `Kegiatan #${eventId}`}
                                            </span>
                                            <span className="shrink-0 font-medium text-espresso">
                                                {count} pendaftar
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-sand/50">
                                            <div
                                                className="h-full rounded-full bg-gold"
                                                style={{
                                                    width: `${(count / maxEventCount) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            Anggota per kecamatan
                        </h2>
                        <p className="mt-1 text-sm text-mocha/80">
                            Sebaran domisili dari {totalMembers} anggota terdaftar.
                        </p>

                        <div className="mt-6 space-y-5">
                            {districtEntries.map(([district, count]) => (
                                <div key={district} className="space-y-2">
                                    <div className="flex items-center justify-between gap-3 text-xs">
                                        <span className="text-mocha/85">{district}</span>
                                        <span className="font-medium text-espresso">
                                            {count} anggota
                                        </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-sand/50">
                                        <div
                                            className="h-full rounded-full bg-mocha"
                                            style={{
                                                width: `${(count / maxDistrictCount) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="rounded-3xl border border-taupe/25 bg-espresso p-6 text-ivory shadow-editorial sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-2">
                            <Badge variant="gold">Catatan agregat</Badge>
                            <p className="font-serif text-2xl">
                                Indeks muhasabah komunitas {summary.averageIndex ?? 0}% pada{' '}
                                {summary.period ?? '—'}.
                            </p>
                            <p className="max-w-2xl text-xs text-ivory/70">
                                Angka ini merupakan rata-rata agregat. Laporan tidak memuat
                                jawaban atau jurnal pribadi peserta.
                            </p>
                        </div>
                        <Button href="/admin/assessments" variant="gold" size="sm">
                            Lihat rekap muhasabah
                        </Button>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
