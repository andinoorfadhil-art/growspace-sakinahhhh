import { Link, usePage } from '@inertiajs/react';
import Avatar from '../../Components/Atoms/Avatar';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import StatsGrid from '../../Components/Organisms/StatsGrid';
import { presentRegistration } from '../../Data/presenters';
import AdminLayout from '../../Layouts/AdminLayout';

const REGISTRATION_VARIANTS = {
    Terdaftar: 'success',
    Hadir: 'gold',
    Dibatalkan: 'danger',
};

export default function Dashboard({
    stats = [],
    recentRegistrations = [],
    communitySummary = { dimensions: [] },
}) {
    const flash = usePage().props.flash;
    const registrations = recentRegistrations.map((registration) =>
        presentRegistration(registration),
    );
    const dimensions = communitySummary.dimensions ?? [];

    return (
        <AdminLayout
            title="Dashboard Admin"
            activePath="/admin/dashboard"
        >
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-3">
                        <Badge variant="gold">Panel Admin</Badge>
                        <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                            Ringkasan komunitas hari ini.
                        </h1>
                        <p className="text-sm text-mocha/85">
                            Pantau anggota, kegiatan, dan pertumbuhan komunitas Muslimah Sakinah
                            Jambi dari satu tempat.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button href="/admin/events" variant="gold" size="sm">
                            <Icon name="plus" className="h-3.5 w-3.5" />
                            Tambah kegiatan
                        </Button>
                        <Button href="/admin/articles" variant="outline" size="sm">
                            <Icon name="pencil" className="h-3.5 w-3.5" />
                            Tulis artikel
                        </Button>
                    </div>
                </header>

                {flash?.status && (
                    <div
                        role="status"
                        className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
                    >
                        {flash.status}
                    </div>
                )}

                <StatsGrid
                    stats={stats}
                    title="Ringkasan komunitas"
                    subtitle="Angka agregat langsung dari data komunitas."
                />

                <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
                    <section className="rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-serif text-2xl font-semibold text-espresso">
                                    Pendaftaran terbaru
                                </h2>
                                <p className="mt-1 text-sm text-mocha/80">
                                    Lima pendaftaran kegiatan terakhir.
                                </p>
                            </div>
                            <Link
                                href="/admin/events"
                                className="inline-flex items-center gap-1 text-xs font-medium text-gold hover:text-mocha"
                            >
                                Lihat semua
                                <Icon name="arrow-right" className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        <div className="mt-6 space-y-3">
                            {registrations.length === 0 ? (
                                <p className="rounded-2xl border border-dashed border-taupe/40 p-6 text-center text-sm text-taupe">
                                    Belum ada pendaftaran kegiatan terbaru.
                                </p>
                            ) : (
                                registrations.map((registration) => (
                                    <div
                                        key={registration.id}
                                        className="flex items-center justify-between gap-4 rounded-2xl border border-sand/70 bg-ivory px-4 py-3"
                                    >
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
                                                    {registration.eventTitle}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            <Badge
                                                variant={
                                                    REGISTRATION_VARIANTS[registration.status] ??
                                                    'sand'
                                                }
                                            >
                                                {registration.status}
                                            </Badge>
                                            <span className="text-[10px] text-taupe">
                                                {registration.registeredAt}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    <section className="rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                        <div className="space-y-1">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Progres komunitas
                            </h2>
                            <p className="text-sm text-mocha/80">
                                Rata-rata skor muhasabah per dimensi, {communitySummary.period}.
                            </p>
                        </div>

                        <div className="mt-6 space-y-5">
                            {dimensions.length === 0 ? (
                                <p className="rounded-2xl border border-dashed border-taupe/40 p-6 text-center text-sm text-taupe">
                                    Belum ada asesmen komunitas pada periode ini.
                                </p>
                            ) : (
                                dimensions.map((dimension) => {
                                    const percentage = (dimension.average / 15) * 100;

                                    return (
                                        <div key={dimension.key} className="space-y-2">
                                            <div className="flex items-center justify-between gap-3 text-xs">
                                                <span className="font-medium text-espresso">
                                                    {dimension.name}
                                                </span>
                                                <span className="text-gold">
                                                    {dimension.average}/15
                                                </span>
                                            </div>
                                            <div className="h-2 w-full overflow-hidden rounded-full bg-sand/50">
                                                <div
                                                    className="h-full rounded-full bg-gold"
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        <Link
                            href="/admin/assessments"
                            className="mt-7 inline-flex items-center gap-2 text-xs font-medium text-gold hover:text-mocha"
                        >
                            Lihat rekap lengkap
                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                        </Link>
                    </section>
                </div>

                <section className="grid gap-4 sm:grid-cols-2">
                    <Button
                        href="/admin/events"
                        variant="secondary"
                        className="h-auto flex-col items-start gap-2 rounded-2xl px-6 py-6 text-left"
                    >
                        <Icon name="calendar" className="h-5 w-5 text-gold" />
                        <span className="font-serif text-xl text-espresso">
                            Kelola kegiatan &amp; kuota
                        </span>
                        <span className="text-xs font-normal text-mocha/80">
                            Tambah kajian, ubah jadwal, dan lihat pendaftar.
                        </span>
                    </Button>

                    <Button
                        href="/admin/articles"
                        variant="secondary"
                        className="h-auto flex-col items-start gap-2 rounded-2xl px-6 py-6 text-left"
                    >
                        <Icon name="book-open" className="h-5 w-5 text-gold" />
                        <span className="font-serif text-xl text-espresso">
                            Kelola artikel pembinaan
                        </span>
                        <span className="text-xs font-normal text-mocha/80">
                            Tulis, sunting, dan atur status publikasi.
                        </span>
                    </Button>
                </section>
            </div>
        </AdminLayout>
    );
}
