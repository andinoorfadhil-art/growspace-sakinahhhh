import { Head, Link } from '@inertiajs/react';
import Icon from '../Components/Atoms/Icon';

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

            <div className="relative isolate flex min-h-screen flex-col bg-transparent">
                <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
                    <div className="space-y-6">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)] transition-colors hover:text-[#FAF0D7]"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B69A60]/50 bg-[#FAF7F2]/90 text-espresso backdrop-blur-md">
                                <Icon name="sparkles" className="h-4 w-4" />
                            </span>
                            <span className="font-serif text-lg font-semibold">GrowSpace</span>
                        </Link>

                        <div className="space-y-2 text-center">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                                GrowSpace
                            </p>
                            <h1 className="font-serif text-3xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-4xl">
                                {title}
                            </h1>
                            <p className="text-sm leading-relaxed text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">{subtitle}</p>
                        </div>

                        <div
                            className={`growspace-glass-card rounded-2xl p-6 sm:p-8 ${className}`.trim()}
                        >
                            {children}
                        </div>

                        <p className="text-center text-xs leading-relaxed text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                            Dengan melanjutkan, kamu menyetujui penggunaan data sesuai kebijakan
                            privasi GrowSpace.
                        </p>
                    </div>
                </div>

                <p className="relative z-10 pb-8 text-center text-[11px] uppercase tracking-[0.22em] text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                    © {year} GrowSpace · Sakinah Jambi
                </p>
            </div>
        </>
    );
}
