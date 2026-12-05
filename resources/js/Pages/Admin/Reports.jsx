import { useState } from 'react';
import { router } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import { formatDate, formatMonthYear, formatRupiah, presentRegistration } from '../../Data/presenters';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Reports({
    registrations = [],
    periods = [],
    period = '',
    statusCounts = {},
    districtCounts = {},
    eventCounts = {},
    summary = {},
    rentalIncome = {},
    eventIncome = {},
}) {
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

    const displayedNotice = notice;

    return (
        <AdminLayout
            title="Laporan Komunitas | GrowSpace"
            activePath="/admin/reports"
        >
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-3">
                        <Badge variant="gold">Laporan</Badge>
                        <h1 className="font-serif text-3xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-4xl">
                            Laporan Komunitas
                        </h1>
                        <p className="text-sm text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                            Ringkasan pendaftaran, keaktifan anggota, dan sebaran domisili
                            untuk membantu evaluasi kegiatan.
                        </p>
                    </div>

                    <Button variant="outline" size="sm" onClick={downloadSummary} className="border-[#E8CFA0]/80! text-[#FAF0D7]! bg-[#24150E]/45! backdrop-blur-xs hover:bg-[#FAF0D7]! hover:text-[#38271F]! transition-colors">
                        <Icon name="file-text" className="h-3.5 w-3.5" />
                        Unduh ringkasan
                    </Button>
                </header>

                {displayedNotice && (
                    <div
                        role="status"
                        className="flex items-start gap-2 rounded-xl border border-gold/30 bg-gold/10 p-4 text-sm text-mocha"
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

                <section className="space-y-4 rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                Pustaka Sakinah
                            </p>
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Pemasukan Sewa Buku
                            </h2>
                        </div>
                        <Badge variant="ivory">{rentalIncome.active_count ?? 0} sewa aktif</Badge>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-gold/40 bg-gold/10 p-5">
                            <p className="text-xs text-taupe">Pemasukan Lunas</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {formatRupiah(rentalIncome.total_paid ?? 0)}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">
                                {rentalIncome.paid_count ?? 0} transaksi lunas
                            </p>
                        </div>
                        <div className="rounded-2xl border border-sand/70 bg-ivory p-5">
                            <p className="text-xs text-taupe">Menunggu Pembayaran</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {formatRupiah(rentalIncome.total_pending ?? 0)}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">
                                {rentalIncome.pending_count ?? 0} transaksi menunggu
                            </p>
                        </div>
                        <div className="rounded-2xl border border-sand/70 bg-ivory p-5">
                            <p className="text-xs text-taupe">Total Transaksi</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {rentalIncome.total_transactions ?? 0}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">
                                Seluruh pengajuan sewa buku
                            </p>
                        </div>
                        <div className="rounded-2xl border border-sand/70 bg-ivory p-5">
                            <p className="text-xs text-taupe">Sewa Aktif</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {rentalIncome.active_count ?? 0}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">
                                Menunggu konfirmasi atau sedang disewa
                            </p>
                        </div>
                    </div>
                </section>

                <section className="space-y-4 rounded-3xl border border-sand/60 bg-[#FAF7F2] p-6 shadow-card sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                Kegiatan
                            </p>
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Rekap Keuangan Kegiatan
                            </h2>
                        </div>
                        <Badge variant="ivory">{eventIncome.total_transactions ?? 0} transaksi berbayar</Badge>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

                    <div className="overflow-x-auto rounded-2xl border border-sand/70 bg-ivory-light growspace-glass-card">
                        <table className="w-full min-w-[720px] text-left text-sm">
                            <thead className="border-b border-sand/70 bg-sand/30 text-[11px] uppercase tracking-[0.1em] text-taupe">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Anggota</th>
                                    <th className="px-4 py-3 font-medium">Kegiatan</th>
                                    <th className="px-4 py-3 font-medium">Nominal</th>
                                    <th className="px-4 py-3 font-medium">Metode</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Tanggal Bayar</th>
                                    <th className="px-4 py-3 font-medium">Bukti</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-sand/70">
                                {(eventIncome.payments ?? []).length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-sm text-taupe">
                                            Belum ada pembayaran kegiatan berbayar.
                                        </td>
                                    </tr>
                                ) : (
                                    (eventIncome.payments ?? []).map((payment) => (
                                        <tr key={payment.id}>
                                            <td className="px-4 py-3 text-espresso">{payment.member_name ?? 'Anggota'}</td>
                                            <td className="px-4 py-3 text-mocha/85">{payment.event_title ?? 'Kegiatan GrowSpace'}</td>
                                            <td className="px-4 py-3 font-medium text-espresso">{formatRupiah(payment.nominal_bayar ?? 0)}</td>
                                            <td className="px-4 py-3 text-mocha/85">{payment.metode_pembayaran ?? '-'}</td>
                                            <td className="px-4 py-3">
                                                <Badge variant={payment.status_pembayaran === 'Lunas' ? 'success' : payment.status_pembayaran === 'Menunggu Verifikasi' ? 'gold' : 'warning'}>
                                                    {payment.status_pembayaran ?? 'Belum Bayar'}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-taupe">{payment.tanggal_bayar ? formatDate(payment.tanggal_bayar) : '-'}</td>
                                            <td className="px-4 py-3 text-xs">
                                                {payment.bukti_pembayaran_url ? (
                                                    <a href={payment.bukti_pembayaran_url} target="_blank" rel="noreferrer" className="font-medium text-mocha underline">
                                                        Lihat Bukti
                                                    </a>
                                                ) : '-'}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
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

                    <div className="mt-6 overflow-x-auto rounded-2xl border border-sand/70 bg-ivory-light growspace-glass-card">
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
                    <div className="rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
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
                                            <span className="shrink-0 font-serif font-medium text-espresso">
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

                    <div className="rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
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
                                        <span className="font-serif font-medium text-espresso">
                                            {count} anggota
                                        </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-sand/50">
                                        <div
                                            className="h-full rounded-full bg-ivory-light"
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

                <section className="rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 text-espresso shadow-editorial sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-2">
                            <Badge variant="gold">Catatan agregat</Badge>
                            <p className="font-serif text-2xl">
                                Indeks muhasabah komunitas {summary.averageIndex ?? 0}% pada{' '}
                                {summary.period ?? '—'}.
                            </p>
                            <p className="max-w-2xl text-xs text-mocha/70">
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

