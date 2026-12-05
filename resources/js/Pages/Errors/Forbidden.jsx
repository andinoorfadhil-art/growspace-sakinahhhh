import { Head, Link, usePage } from '@inertiajs/react';
import Icon from '../../Components/Atoms/Icon';

export default function Forbidden({ status = 403 }) {
    const user = usePage().props.auth?.user ?? null;

    const dashboardHref =
        user?.role === 'admin'
            ? '/admin/dashboard'
            : user?.role === 'peserta'
              ? '/peserta/dashboard'
              : '/login';

    return (
        <div className="relative isolate min-h-screen overflow-hidden bg-transparent px-6 py-16">
            <Head title="403 — Akses Halaman Terbatas" />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-24 z-10 h-72 w-72 rounded-full border border-gold/30"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -right-20 z-10 h-80 w-80 rounded-full border border-ivory/10"
            />

            <main className="relative z-10 mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl flex-col items-center justify-center text-center">
                <p className="font-serif text-8xl font-semibold leading-none text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-9xl">
                    {status}
                </p>
                <div className="mt-5 h-px w-16 bg-gold" />

                <h1 className="mt-7 font-serif text-3xl font-semibold leading-tight text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-4xl">
                    Akses Halaman Terbatas
                </h1>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)] sm:text-base">
                    Halaman ini hanya dapat dibuka oleh peran yang sesuai, yaitu Admin atau
                    Peserta. Silakan kembali ke halaman yang tersedia untuk akun Anda.
                </p>

                <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                    <Link
                        href={dashboardHref}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-7 py-3 text-sm font-medium text-[#FAF0D7] shadow-sm transition-colors hover:bg-mocha focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light"
                    >
                        <Icon name="home" className="h-4 w-4" />
                        {user ? 'Kembali ke Dashboard' : 'Masuk ke Akun'}
                    </Link>
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E8CFA0]/80 px-7 py-3 text-sm font-medium text-[#FAF0D7] bg-[#24150E]/45 backdrop-blur-xs drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] transition-colors hover:bg-[#FAF0D7] hover:text-[#38271F] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light"
                    >
                        <Icon name="arrow-left" className="h-4 w-4" />
                        Kembali ke Beranda
                    </Link>
                </div>

                <p className="mt-12 text-[11px] uppercase tracking-[0.22em] text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                    GrowSpace · Sakinah Jambi
                </p>
            </main>
        </div>
    );
}

