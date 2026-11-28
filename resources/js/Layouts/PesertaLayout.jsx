import { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Avatar from '../Components/Atoms/Avatar';
import Icon from '../Components/Atoms/Icon';

const NAVIGATION = [
    { label: 'Dashboard', href: '/peserta/dashboard', icon: 'home' },
    { label: 'Profil Saya', href: '/peserta/profile', icon: 'user' },
    { label: 'Katalog Event', href: '/events', icon: 'calendar' },
    { label: 'Event Saya', href: '/peserta/events', icon: 'clipboard' },
    {
        label: 'Ruang Bertumbuh',
        icon: 'sparkles',
        children: [
            {
                label: 'Self-Assessment',
                href: '/peserta/assessment',
                icon: 'check-circle',
            },
            {
                label: 'Jurnal Refleksi',
                href: '/peserta/journal',
                icon: 'book-open',
            },
        ],
    },
];

function isActive(href, activePath) {
    return activePath === href || activePath.startsWith(`${href}/`);
}

function PesertaSidebar({ activePath, user, onNavigate, className = '' }) {
    const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
    const accountMenuRef = useRef(null);

    useEffect(() => {
        if (! isAccountMenuOpen) {
            return;
        }

        const handleOutsideClick = (event) => {
            if (accountMenuRef.current && ! accountMenuRef.current.contains(event.target)) {
                setIsAccountMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);

        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [isAccountMenuOpen]);

    return (
        <aside
            className={`flex h-full w-64 shrink-0 flex-col border-r border-taupe/25 bg-ivory-light ${className}`.trim()}
        >
            <div className="flex items-center gap-3 border-b border-sand/70 px-5 py-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                    <Icon name="heart" className="h-5 w-5" />
                </span>
                <span className="leading-tight">
                    <span className="block font-serif text-lg font-semibold text-espresso">
                        Ruang Peserta
                    </span>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-taupe">
                        GrowSpace
                    </span>
                </span>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Navigasi peserta">
                <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-taupe">
                    Menu peserta
                </p>

                {NAVIGATION.map((item) => {
                    if (item.children?.length) {
                        const groupIsActive = item.children.some((child) =>
                            isActive(child.href, activePath),
                        );

                        return (
                            <div key={item.label} className="space-y-1">
                                <div
                                    className={[
                                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm',
                                        groupIsActive
                                            ? 'bg-sand/50 font-medium text-espresso'
                                            : 'text-mocha',
                                    ].join(' ')}
                                >
                                    <Icon name={item.icon} className="h-4 w-4 shrink-0" />
                                    <span>{item.label}</span>
                                </div>

                                <div className="ml-5 space-y-1 border-l border-sand/70 pl-3">
                                    {item.children.map((child) => (
                                        <Link
                                            key={child.href}
                                            href={child.href}
                                            onClick={onNavigate}
                                            className={[
                                                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors duration-200',
                                                isActive(child.href, activePath)
                                                    ? 'bg-espresso text-ivory'
                                                    : 'text-taupe hover:bg-sand/40 hover:text-espresso',
                                            ].join(' ')}
                                        >
                                            <Icon name={child.icon} className="h-3.5 w-3.5" />
                                            {child.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        );
                    }

                    const active = isActive(item.href, activePath);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            className={[
                                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm',
                                'transition-colors duration-200',
                                active
                                    ? 'bg-espresso font-medium text-ivory'
                                    : 'text-mocha hover:bg-sand/40 hover:text-espresso',
                            ].join(' ')}
                        >
                            <Icon name={item.icon} className="h-4 w-4 shrink-0" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t border-sand/70 p-3">
                <div ref={accountMenuRef} className="relative">
                    {isAccountMenuOpen && (
                        <div
                            role="menu"
                            aria-label="Menu akun peserta"
                            className="absolute bottom-full left-0 right-0 z-30 mb-2 rounded-2xl border border-sand/70 bg-ivory-light p-1.5 shadow-editorial"
                        >
                            <Link
                                href="/peserta/profile"
                                role="menuitem"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-mocha transition-colors duration-200 hover:bg-sand/40 hover:text-espresso"
                            >
                                <Icon name="user" className="h-4 w-4 shrink-0 text-gold" />
                                Profil Saya
                            </Link>
                            <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                    setIsAccountMenuOpen(false);
                                    router.post('/logout');
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-mocha transition-colors duration-200 hover:border-[#D8B2AA] hover:bg-[#F2E0DC]/70 hover:text-[#7A3229]"
                            >
                                <Icon name="logout" className="h-4 w-4 shrink-0 text-gold" />
                                Keluar
                            </button>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setIsAccountMenuOpen((open) => ! open)}
                        aria-expanded={isAccountMenuOpen}
                        aria-haspopup="menu"
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-left transition-colors duration-200 hover:bg-sand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
                    >
                        <Avatar name={user?.name ?? ''} size="sm" />
                        <span className="min-w-0 flex-1 text-left">
                            <span className="block truncate text-xs font-medium text-espresso">
                                {user?.name ?? 'Anggota GrowSpace'}
                            </span>
                            <span className="block truncate text-[10px] text-taupe">
                                {user?.role_label ?? user?.role ?? 'Peserta GrowSpace'}
                            </span>
                        </span>
                        <Icon
                            name="chevron-down"
                            className={`h-4 w-4 shrink-0 text-taupe transition-transform duration-200 ${isAccountMenuOpen ? 'rotate-180' : ''}`}
                        />
                    </button>
                </div>
            </div>
        </aside>
    );
}

export default function PesertaLayout({
    children,
    title = 'Ruang Peserta',
    activePath = '/peserta/dashboard',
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
                <PesertaSidebar
                    activePath={activePath}
                    user={resolvedUser}
                    onNavigate={closeSidebar}
                    className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:overflow-y-auto lg:self-start"
                />

                {isSidebarOpen && (
                    <button
                        type="button"
                        aria-label="Tutup sidebar peserta"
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
                    <PesertaSidebar
                        activePath={activePath}
                        user={resolvedUser}
                        onNavigate={closeSidebar}
                    />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-taupe/20 bg-ivory/90 px-4 py-3 backdrop-blur sm:px-6">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setIsSidebarOpen(true)}
                                aria-label="Buka sidebar peserta"
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-taupe/30 text-mocha transition-colors hover:bg-sand/40 hover:text-espresso lg:hidden"
                            >
                                <Icon name="menu" className="h-4 w-4" />
                            </button>

                            <div className="leading-tight">
                                <p className="text-[10px] uppercase tracking-[0.16em] text-taupe">
                                    GrowSpace
                                </p>
                                <h1 className="font-serif text-lg font-semibold text-espresso">
                                    Ruang Peserta
                                </h1>
                            </div>
                        </div>

                        <div className="hidden items-center gap-2 text-xs text-mocha sm:flex">
                            <Icon name="sparkles" className="h-4 w-4 text-gold" />
                            Terus bertumbuh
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
