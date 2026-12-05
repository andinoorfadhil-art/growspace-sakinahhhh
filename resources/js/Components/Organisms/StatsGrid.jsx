import StatCard from '../Molecules/StatCard';

const STATS_BY_AUDIENCE = {
    admin: [
        {
            label: 'Peserta aktif',
            value: '248',
            icon: 'users',
            accent: 'espresso',
            note: '+12 bulan ini',
            trend: 'up',
        },
        {
            label: 'Kegiatan terjadwal',
            value: '12',
            icon: 'calendar',
            accent: 'gold',
            note: '3 kegiatan bulan depan',
            trend: 'neutral',
        },
        {
            label: 'Artikel terbit',
            value: '36',
            icon: 'book-open',
            accent: 'mocha',
            note: '+5 minggu ini',
            trend: 'up',
        },
        {
            label: 'Kuota terisi',
            value: '78%',
            icon: 'check-circle',
            accent: 'sand',
            note: 'Dari total 320 kursi',
            trend: 'neutral',
        },
    ],
    peserta: [
        {
            label: 'Kegiatan diikuti',
            value: '4',
            icon: 'calendar',
            accent: 'gold',
            note: '2 kegiatan mendatang',
            trend: 'up',
        },
        {
            label: 'Artikel dibaca',
            value: '18',
            icon: 'book-open',
            accent: 'mocha',
            note: '+3 minggu ini',
            trend: 'up',
        },
        {
            label: 'Poin sakinah',
            value: '240',
            icon: 'star',
            accent: 'espresso',
            note: 'Terus bertambah',
            trend: 'up',
        },
        {
            label: 'Sertifikat',
            value: '2',
            icon: 'check-circle',
            accent: 'sand',
            note: 'Siap diunduh',
            trend: 'neutral',
        },
    ],
};

const GRID_CLASSES = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

export default function StatsGrid({
    audience = 'admin',
    stats,
    title,
    subtitle,
    columns = 4,
    className = '',
}) {
    const resolvedStats = stats ?? STATS_BY_AUDIENCE[audience] ?? STATS_BY_AUDIENCE.admin;
    const resolvedTitle =
        title ?? (audience === 'admin' ? 'Ringkasan Admin' : 'Ringkasan Saya');
    const resolvedSubtitle =
        subtitle ??
        (audience === 'admin'
            ? 'Gambaran singkat aktivitas komunitas hari ini.'
            : 'Perjalanan kecilmu di GrowSpace sejauh ini.');

    return (
        <section className={`w-full ${className}`.trim()}>
            <div className="space-y-1">
                <h2 className="font-serif text-3xl font-semibold text-espresso">{resolvedTitle}</h2>
                <p className="text-sm text-mocha/80">{resolvedSubtitle}</p>
            </div>

            <div className={`mt-6 grid gap-5 ${GRID_CLASSES[columns] ?? GRID_CLASSES[4]}`}>
                {resolvedStats.map((stat, index) => (
                    <StatCard key={stat.label ?? index} {...stat} />
                ))}
            </div>
        </section>
    );
}

