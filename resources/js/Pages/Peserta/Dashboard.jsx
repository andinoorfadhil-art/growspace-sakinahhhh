import { Link, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import StatCard from '../../Components/Molecules/StatCard';
import {
    presentAssessment,
    presentDimension,
    presentRegistration,
} from '../../Data/presenters';
import PesertaLayout from '../../Layouts/PesertaLayout';

function ProgressRing({ value, label, icon, max = 15 }) {
    const radius = 32;
    const circumference = 2 * Math.PI * radius;
    const ratio = Math.min(Math.max(value / Math.max(1, max), 0), 1);

    return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-taupe/20 bg-ivory-light p-5 text-center shadow-card">
            <div className="relative h-24 w-24">
                <svg
                    viewBox="0 0 80 80"
                    className="h-full w-full -rotate-90"
                    aria-hidden="true"
                >
                    <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        fill="none"
                        strokeWidth="6"
                        className="stroke-sand/60"
                    />
                    <circle
                        cx="40"
                        cy="40"
                        r={radius}
                        fill="none"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference * (1 - ratio)}
                        className="stroke-gold transition-all duration-500"
                    />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Icon name={icon} className="h-4 w-4 text-gold" />
                    <span className="font-serif text-sm font-semibold text-espresso">
                        {value}/{max}
                    </span>
                </div>
            </div>

            <p className="text-xs font-medium leading-snug text-mocha">{label}</p>
        </div>
    );
}

export default function Dashboard({
    registrations = [],
    latestAssessment,
    dimensions = [],
    stats = [],
}) {
    const { auth, flash } = usePage().props;
    const firstName = auth?.user?.name?.split(' ')[0] ?? 'Sakinah';
    const latest = presentAssessment(latestAssessment);

    const presentedRegistrations = registrations
        .map((registration) => presentRegistration(registration))
        .filter(Boolean);
    const upcomingEvents = presentedRegistrations.filter(
        (registration) =>
            registration.rawStatus === 'registered' &&
            registration.event?.rawStatus === 'upcoming',
    );

    return (
        <PesertaLayout
            title="Dashboard Peserta"
            activePath="/peserta/dashboard"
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

                <header className="space-y-3">
                    <Badge variant="gold">Ruang Bertumbuh</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                        Selamat datang kembali, {firstName}.
                    </h1>
                    <p className="text-sm leading-relaxed text-mocha/85">
                        Setiap langkah kecil hari ini masih berarti. Lihat progresmu, lanjutkan
                        muhasabah, dan temani refleksimu dengan catatan jurnal.
                    </p>
                </header>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {stats.map((stat) => (
                        <StatCard key={stat.label} {...stat} />
                    ))}
                </div>

                <section className="rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="space-y-1">
                            <h2 className="font-serif text-2xl font-semibold text-espresso sm:text-3xl">
                                Progres 4 dimensi pertumbuhan
                            </h2>
                            <p className="text-sm text-mocha/80">
                                {latest
                                    ? `Ringkasan muhasabah terakhir, ${latest.date}.`
                                    : 'Belum ada asesmen.'}
                            </p>
                        </div>

                        <Button href="/peserta/assessment" variant="outline" size="sm">
                            Isi muhasabah
                            <Icon name="arrow-right" className="h-3.5 w-3.5" />
                        </Button>
                    </div>

                    <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {dimensions.map((dimension) => {
                            const presented = presentDimension(dimension);

                            if (!presented) {
                                return null;
                            }

                            return (
                                <ProgressRing
                                    key={presented.key}
                                    label={presented.name}
                                    icon={presented.icon}
                                    value={latest?.scores?.[presented.key] ?? 0}
                                />
                            );
                        })}
                    </div>
                </section>

                <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
                    <section className="rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-serif text-2xl font-semibold text-espresso">
                                    Kajian terdekat
                                </h2>
                                <p className="mt-1 text-sm text-mocha/80">
                                    Kegiatan yang sudah kamu daftarkan.
                                </p>
                            </div>
                            <Icon name="calendar" className="h-5 w-5 text-gold" />
                        </div>

                        <div className="mt-6 space-y-3">
                            {upcomingEvents.slice(0, 3).map((registration) => (
                                <Link
                                    key={registration.id}
                                    href={
                                        registration.event?.slug
                                            ? `/events/${registration.event.slug}`
                                            : '/events'
                                    }
                                    className="group flex flex-col gap-3 rounded-2xl border border-sand/70 bg-ivory p-4 transition-colors hover:border-gold/60 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl border border-gold/40 bg-gold/10 text-gold">
                                            <Icon name="calendar" className="h-4 w-4" />
                                        </span>
                                        <div className="min-w-0">
                                            <p className="font-medium text-espresso group-hover:text-mocha">
                                                {registration.eventTitle}
                                            </p>
                                            <p className="mt-1 text-xs text-taupe">
                                                {registration.event?.date ?? '—'} ·{' '}
                                                {registration.event?.time ?? '—'}
                                            </p>
                                            <p className="mt-0.5 text-xs text-taupe">
                                                {registration.event?.location ?? 'Lokasi belum diumumkan'}
                                            </p>
                                        </div>
                                    </div>

                                    <Icon
                                        name="arrow-right"
                                        className="h-4 w-4 shrink-0 text-taupe transition-transform group-hover:translate-x-1 group-hover:text-gold"
                                    />
                                </Link>
                            ))}

                            {upcomingEvents.length === 0 && (
                                <p className="rounded-2xl border border-dashed border-taupe/40 bg-ivory px-5 py-8 text-center text-sm text-mocha">
                                    Belum ada kajian yang akan datang untukmu.
                                </p>
                            )}
                        </div>
                    </section>

                    <section className="space-y-4 rounded-3xl border border-taupe/25 bg-espresso p-6 text-ivory shadow-editorial sm:p-8">
                        <div className="space-y-1">
                            <h2 className="font-serif text-2xl font-semibold">
                                Pintasan cepat
                            </h2>
                            <p className="text-xs text-ivory/70">
                                Kembali ke ruang bertumbuhmu.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <Link
                                href="/peserta/assessment"
                                className="flex items-center justify-between gap-3 rounded-2xl border border-ivory/15 bg-ivory/5 px-4 py-3 transition-colors hover:bg-ivory/10"
                            >
                                <span className="flex items-center gap-3 text-sm">
                                    <Icon name="check-circle" className="h-4 w-4 text-gold" />
                                    Muhasabah Diri
                                </span>
                                <Icon name="arrow-right" className="h-4 w-4 text-gold" />
                            </Link>

                            <Link
                                href="/peserta/journal"
                                className="flex items-center justify-between gap-3 rounded-2xl border border-ivory/15 bg-ivory/5 px-4 py-3 transition-colors hover:bg-ivory/10"
                            >
                                <span className="flex items-center gap-3 text-sm">
                                    <Icon name="book-open" className="h-4 w-4 text-gold" />
                                    Jurnal Refleksi
                                </span>
                                <Icon name="arrow-right" className="h-4 w-4 text-gold" />
                            </Link>
                        </div>

                        <p className="pt-2 font-serif text-sm italic leading-relaxed text-ivory/70">
                            “Tumbuh pelan pun tetap pertumbuhan.”
                        </p>
                    </section>
                </div>
            </div>
        </PesertaLayout>
    );
}
