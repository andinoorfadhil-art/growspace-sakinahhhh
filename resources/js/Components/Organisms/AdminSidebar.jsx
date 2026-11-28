import { useEffect, useRef, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import Avatar from '../Atoms/Avatar';
import Icon from '../Atoms/Icon';

const DEFAULT_NAVIGATION = [
    { label: 'Ringkasan', href: '/admin/dashboard', icon: 'home' },
    { label: 'Kegiatan', href: '/admin/events', icon: 'calendar' },
    { label: 'Artikel', href: '/admin/articles', icon: 'book-open' },
    { label: 'Anggota', href: '/admin/members', icon: 'users' },
    { label: 'Muhasabah', href: '/admin/assessments', icon: 'check-circle' },
    { label: 'Laporan', href: '/admin/reports', icon: 'clipboard' },
    { label: 'Pengaturan', href: '/admin/settings', icon: 'settings' },
];

export default function AdminSidebar({
    navigation = DEFAULT_NAVIGATION,
    activePath = '/admin/dashboard',
    user = null,
    className = '',
}) {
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

    const isActive = (href) =>
        activePath === href || activePath.startsWith(`${href}/`);

    return (
        <aside
            className={`flex h-full w-64 shrink-0 flex-col border-r border-taupe/25 bg-ivory-light ${className}`.trim()}
        >
            <div className="flex items-center gap-3 border-b border-sand/70 px-5 py-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                    <Icon name="sparkles" className="h-5 w-5" />
                </span>
                <span className="leading-tight">
                    <span className="block font-serif text-lg font-semibold text-espresso">
                        GrowSpace
                    </span>
                    <span className="block text-[10px] uppercase tracking-[0.18em] text-taupe">
                        Panel Admin
                    </span>
                </span>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Navigasi admin">
                <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-taupe">
                    Menu utama
                </p>
                {navigation.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={[
                            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm',
                            'transition-colors duration-200',
                            isActive(item.href)
                                ? 'bg-espresso font-medium text-ivory'
                                : 'text-mocha hover:bg-sand/40 hover:text-espresso',
                        ].join(' ')}
                    >
                        <Icon name={item.icon} className="h-4 w-4 shrink-0" />
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="border-t border-sand/70 p-3">
                <div ref={accountMenuRef} className="relative">
                    {isAccountMenuOpen && (
                        <div
                            role="menu"
                            aria-label="Menu akun admin"
                            className="absolute bottom-full left-0 right-0 z-30 mb-2 rounded-2xl border border-sand/70 bg-ivory-light p-1.5 shadow-editorial"
                        >
                            <Link
                                href="/admin/profile"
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
                        <Avatar name={user?.name ?? 'Admin'} size="sm" />
                        <span className="min-w-0 flex-1 text-left">
                            <span className="block truncate text-xs font-medium text-espresso">
                                {user?.name ?? 'Administrator'}
                            </span>
                            <span className="block truncate text-[10px] text-taupe">
                                {user?.role_label ?? user?.role ?? 'Administrator'}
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
