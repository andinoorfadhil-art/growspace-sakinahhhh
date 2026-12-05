import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import AdminLayout from '../../Layouts/AdminLayout';

const FOLLOW_UP_ACTIONS = [
    {
        icon: 'calendar',
        title: 'Jadwalkan kajian lanjutan',
        description: 'Angkat topik yang paling banyak membutuhkan pendampingan.',
        href: '/admin/events',
        label: 'Atur kegiatan',
    },
    {
        icon: 'book-open',
        title: 'Siapkan artikel pembinaan',
        description: 'Bantu anggota membawa pulang langkah kecil yang bisa diamalkan.',
        href: '/admin/articles',
        label: 'Kelola artikel',
    },
    {
        icon: 'users',
        title: 'Perkuat lingkaran kecamatan',
        description: 'Hubungkan anggota aktif dengan kegiatan di sekitar domisilinya.',
        href: '/admin/members',
        label: 'Lihat anggota',
    },
];

export default function Assessments({ summary }) {
    const indexChange = summary.averageIndex - summary.previousIndex;
    const lowestDimension = [...summary.dimensions].sort(
        (first, second) => first.average - second.average,
    )[0];

    return (
        <AdminLayout
            title="Rekap Muhasabah | GrowSpace"
            activePath="/admin/assessments"
        >
            <div className="space-y-8">
                <header className="space-y-3">
                    <Badge variant="gold">Rekap komunitas</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-4xl">
                        Muhasabah Komunitas
                    </h1>
                    <p className="text-sm text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                        Ringkasan agregat hasil Self-Assessment anggota per {summary.period}.
                        Hanya nilai rata-rata dan wawasan komunitas yang ditampilkan.
                    </p>
                </header>

                <div className="flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold/10 p-4 text-xs text-mocha">
                    <Icon name="check-circle" className="mt-px h-4 w-4 shrink-0" />
                    <span>{summary.note}</span>
                </div>

                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: 'Indeks rata-rata',
                            value: `${summary.averageIndex}%`,
                            note: `+${indexChange} poin dari bulan lalu`,
                            icon: 'sparkles',
                        },
                        {
                            label: 'Responden',
                            value: summary.totalRespondents,
                            note: 'Anggota yang mengisi muhasabah',
                            icon: 'users',
                        },
                        {
                            label: 'Dimensi dipantau',
                            value: summary.dimensions.length,
                            note: 'Aspek pertumbuhan komunitas',
                            icon: 'clipboard',
                        },
                        {
                            label: 'Fokus bulan ini',
                            value: lowestDimension.name.split(' ')[0],
                            note: `Rata-rata ${lowestDimension.average}/15`,
                            icon: 'heart',
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="space-y-3 rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-xs text-taupe">{item.label}</p>
                                <Icon name={item.icon} className="h-5 w-5 text-taupe" />
                            </div>
                            <p className="font-serif text-3xl text-espresso">{item.value}</p>
                            <p className="text-[11px] text-mocha/80">{item.note}</p>
                        </div>
                    ))}
                </section>

                <section className="space-y-5">
                    <div>
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            Progres per dimensi
                        </h2>
                        <p className="mt-1 text-sm text-mocha/80">
                            Skala 3–15 untuk setiap dimensi, dibandingkan dengan rata-rata
                            sebelumnya.
                        </p>
                    </div>

                    <div className="grid gap-4 xl:grid-cols-2">
                        {summary.dimensions.map((dimension) => {
                            const percentage = (dimension.average / 15) * 100;
                            const change = dimension.average - dimension.previousAverage;

                            return (
                                <article
                                    key={dimension.key}
                                    className="space-y-5 rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-mocha">
                                                <Icon
                                                    name={dimension.icon}
                                                    className="h-5 w-5"
                                                />
                                            </span>
                                            <div>
                                                <h3 className="font-serif text-lg font-semibold text-espresso">
                                                    {dimension.name}
                                                </h3>
                                                <p className="text-[11px] text-taupe">
                                                    {dimension.respondents} responden
                                                </p>
                                            </div>
                                        </div>
                                        <Badge variant="success">
                                            <span className="font-serif">
                                                +{change.toFixed(1)} poin
                                            </span>
                                        </Badge>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-mocha/80">
                                                Rata-rata sebelumnya {dimension.previousAverage}
                                            </span>
                                            <span className="font-serif text-base font-semibold text-espresso">
                                                {dimension.average}/15
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-sand/50">
                                            <div
                                                className="h-full rounded-full bg-gold"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>

                                    <p className="rounded-2xl bg-sand/30 p-4 text-sm leading-relaxed text-mocha/85">
                                        {dimension.insight}
                                    </p>
                                </article>
                            );
                        })}
                    </div>
                </section>

                <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
                    <div className="rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            Sebaran kondisi
                        </h2>
                        <p className="mt-1 text-sm text-mocha/80">
                            Pembagian responden berdasarkan interpretasi skor.
                        </p>

                        <div className="mt-6 space-y-5">
                            {summary.distribution.map((item) => (
                                <div key={item.label} className="space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-mocha/85">{item.label}</span>
                                        <span className="font-serif text-sm font-medium text-espresso">
                                            {item.count} anggota · {item.percentage}%
                                        </span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-sand/50">
                                        <div
                                            className="h-full rounded-full bg-ivory-light"
                                            style={{ width: `${item.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-3xl border border-sand/60 bg-ivory-light growspace-glass-card p-6 shadow-card sm:p-8">
                        <div className="space-y-1">
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Tindak lanjut komunitas
                            </h2>
                            <p className="text-sm text-mocha/80">
                                Fokus pendampingan berdasarkan dimensi terendah:{' '}
                                {lowestDimension.name.toLowerCase()}.
                            </p>
                        </div>

                        <div className="mt-6 space-y-3">
                            {FOLLOW_UP_ACTIONS.map((action) => (
                                <div
                                    key={action.title}
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand/70 bg-ivory-light growspace-glass-card px-4 py-4"
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <Icon
                                            name={action.icon}
                                            className="mt-0.5 h-5 w-5 shrink-0 text-mocha"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-espresso">
                                                {action.title}
                                            </p>
                                            <p className="mt-1 text-xs text-mocha/80">
                                                {action.description}
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        href={action.href}
                                        variant="ghost"
                                        size="sm"
                                    >
                                        {action.label}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}

