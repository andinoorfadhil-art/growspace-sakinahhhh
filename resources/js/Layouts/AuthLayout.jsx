import { Head, Link } from '@inertiajs/react';
import Icon from '../Components/Atoms/Icon';

const HIGHLIGHTS = [
    'Kajian yang meneduhkan hari',
    'Komunitas yang saling menguatkan',
    'Ruang refleksi untuk bertumbuh',
];

export default function AuthLayout({
    children,
    title = 'Masuk ke GrowSpace',
    subtitle = 'Sambung kembali perjalananmu bersama komunitas Muslimah Sakinah Jambi.',
    className = '',
}) {
    const year = new Date().getFullYear();

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen bg-ivory-light lg:grid lg:grid-cols-2">
                <div className="relative hidden overflow-hidden bg-linear-to-br from-espresso via-mocha to-espresso px-12 py-14 text-ivory lg:flex lg:flex-col lg:justify-between">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-gold/25"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full border border-ivory/10"
                    />

                    <Link href="/" className="relative z-10 inline-flex items-center gap-3 text-ivory">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-gold/15 text-gold">
                            <Icon name="sparkles" className="h-5 w-5" />
                        </span>
                        <span className="leading-tight">
                            <span className="block font-serif text-lg font-semibold">GrowSpace</span>
                            <span className="block text-[10px] uppercase tracking-[0.18em] text-ivory/60">
                                Sakinah Jambi
                            </span>
                        </span>
                    </Link>

                    <div className="relative z-10 max-w-md space-y-5">
                        <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ivory">
                            <Icon name="heart" className="h-3.5 w-3.5 text-gold" />
                            Ruang tumbuh keluarga Muslimah
                        </span>

                        <h2 className="font-serif text-4xl leading-tight">
                            Tumbuh pelan, berakar pada ilmu.
                        </h2>

                        <p className="text-sm leading-relaxed text-ivory/75">
                            Masuk untuk mengikuti kegiatan, menyimpan artikel, dan merawat
                            perjalanan sakinahmu bersama komunitas.
                        </p>

                        <div className="space-y-3 pt-2 text-sm">
                            {HIGHLIGHTS.map((highlight) => (
                                <div key={highlight} className="flex items-center gap-3">
                                    <Icon
                                        name="check-circle"
                                        className="h-4 w-4 shrink-0 text-gold"
                                    />
                                    <span className="text-ivory/85">{highlight}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="relative z-10 text-xs text-ivory/60">
                        © {year} GrowSpace Sakinah Jambi
                    </p>
                </div>

                <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
                    <div className="w-full max-w-md space-y-6">
                        <Link href="/" className="inline-flex items-center gap-2 lg:hidden">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                                <Icon name="sparkles" className="h-4 w-4" />
                            </span>
                            <span className="font-serif text-lg font-semibold text-espresso">
                                GrowSpace
                            </span>
                        </Link>

                        <div className="space-y-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
                                GrowSpace
                            </p>
                            <h1 className="font-serif text-3xl font-semibold text-espresso">
                                {title}
                            </h1>
                            <p className="text-sm leading-relaxed text-mocha/80">{subtitle}</p>
                        </div>

                        <div
                            className={`rounded-2xl border border-taupe/25 bg-ivory-light p-6 shadow-card ${className}`.trim()}
                        >
                            {children}
                        </div>

                        <p className="text-center text-xs leading-relaxed text-taupe">
                            Dengan melanjutkan, kamu menyetujui penggunaan data sesuai kebijakan
                            privasi GrowSpace.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
