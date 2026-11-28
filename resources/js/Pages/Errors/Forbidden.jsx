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
        <div className="relative min-h-screen overflow-hidden bg-[#FAF6F0] px-6 py-16 text-[#3B281B]">
            <Head title="403 — Akses Halaman Terbatas" />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border border-[#B89352]/30"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full border border-[#3B281B]/10"
            />

            <main className="relative mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl flex-col items-center justify-center text-center">
                <p className="font-serif text-8xl font-semibold leading-none text-[#B89352] sm:text-9xl">
                    {status}
                </p>
                <div className="mt-5 h-px w-16 bg-[#B89352]" />

                <h1 className="mt-7 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                    Akses Halaman Terbatas
                </h1>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#3B281B]/75 sm:text-base">
                    Halaman ini hanya dapat dibuka oleh peran yang sesuai, yaitu Admin atau
                    Peserta. Silakan kembali ke halaman yang tersedia untuk akun Anda.
                </p>

                <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                    <Link
                        href={dashboardHref}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3B281B] px-7 py-3 text-sm font-medium text-[#FAF6F0] shadow-sm transition-colors hover:bg-[#B89352] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89352] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0]"
                    >
                        <Icon name="home" className="h-4 w-4" />
                        {user ? 'Kembali ke Dashboard' : 'Masuk ke Akun'}
                    </Link>
                    <Link
                        href="/"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#B89352]/60 px-7 py-3 text-sm font-medium text-[#3B281B] transition-colors hover:bg-[#B89352]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B89352] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0]"
                    >
                        <Icon name="arrow-left" className="h-4 w-4" />
                        Kembali ke Beranda
                    </Link>
                </div>

                <p className="mt-12 text-[11px] uppercase tracking-[0.22em] text-[#3B281B]/45">
                    GrowSpace · Sakinah Jambi
                </p>
            </main>
        </div>
    );
}
