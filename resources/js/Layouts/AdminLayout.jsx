import { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import Icon from '../Components/Atoms/Icon';
import AdminSidebar from '../Components/Organisms/AdminSidebar';

export default function AdminLayout({
    children,
    title = 'Dashboard Admin',
    activePath = '/admin/dashboard',
    user = null,
    className = '',
}) {
    const sharedUser = usePage().props.auth?.user ?? null;
    const resolvedUser = sharedUser ?? user;
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const closeSidebar = () => setIsSidebarOpen(false);
    const handleMobileSidebarClick = (event) => {
        if (event.target.closest('a')) {
            closeSidebar();
        }
    };

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen bg-ivory text-espresso lg:flex">
                <AdminSidebar
                    activePath={activePath}
                    user={resolvedUser}
                    className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:overflow-y-auto lg:self-start"
                />

                {isSidebarOpen && (
                    <button
                        type="button"
                        aria-label="Tutup sidebar admin"
                        onClick={closeSidebar}
                        className="fixed inset-0 z-40 cursor-pointer bg-espresso/40 lg:hidden"
                    />
                )}

                <div
                    onClick={handleMobileSidebarClick}
                    className={[
                        'fixed inset-y-0 left-0 z-50 w-64 shadow-editorial',
                        'transform transition-transform duration-300 lg:hidden',
                        isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
                    ].join(' ')}
                >
                    <AdminSidebar
                        activePath={activePath}
                        user={resolvedUser}
                        className="h-full"
                    />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-taupe/20 bg-ivory/90 px-4 py-3 backdrop-blur sm:px-6">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setIsSidebarOpen(true)}
                                aria-label="Buka sidebar admin"
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-taupe/30 text-mocha transition-colors hover:bg-sand/40 hover:text-espresso lg:hidden"
                            >
                                <Icon name="menu" className="h-4 w-4" />
                            </button>

                            <div className="leading-tight">
                                <p className="text-[10px] uppercase tracking-[0.16em] text-taupe">
                                    GrowSpace
                                </p>
                                <h1 className="font-serif text-lg font-semibold text-espresso">
                                    Panel Admin
                                </h1>
                            </div>
                        </div>

                        <div className="hidden items-center gap-2 text-xs text-mocha sm:flex">
                            <Icon name="check-circle" className="h-4 w-4 text-gold" />
                            Semua sistem siap
                        </div>
                    </header>

                    <main className={`flex-1 p-4 sm:p-6 lg:p-8 ${className}`.trim()}>
                        {children}
                    </main>
                </div>
            </div>
        </>
    );
}
