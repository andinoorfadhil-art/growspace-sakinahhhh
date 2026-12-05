import { useEffect, useRef, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Avatar from '../Components/Atoms/Avatar';
import Icon from '../Components/Atoms/Icon';
import CommunityFooter from '../Components/CommunityFooter';
import FlashNotice from '../Components/FlashNotice';
import {
    FloralCornerFiligree,
    SwanEmblem,
} from '../Components/NavbarOrnaments';

const PESERTA_DASHBOARD_HREF = '/peserta/dashboard';

const NAVIGATION = [
    { label: 'Beranda', href: PESERTA_DASHBOARD_HREF, icon: 'home' },
    { label: 'Katalog Event', href: '/events', icon: 'calendar' },
    { label: 'Event Saya', href: '/peserta/events', icon: 'clipboard' },
];

const GROWTH_NAVIGATION = [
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
];

const ACTIVE_UNDERLINE =
    'absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#C8A86B] via-[#F2D694] to-[#C8A86B] shadow-[0_0_8px_rgba(230,199,134,0.65)]';

const MOBILE_ACTIVE_UNDERLINE =
    'ml-auto h-[2px] w-6 rounded-full bg-gradient-to-r from-[#C8A86B] via-[#F2D694] to-[#C8A86B] shadow-[0_0_8px_rgba(230,199,134,0.65)]';

const PANEL_CLASSES =
    'border border-[#C8A86B]/40 bg-[#28170F]/95 text-[#FAF7F2] shadow-2xl backdrop-blur-xl';

const AVATAR_CLASSES =
    'border-[#C8A86B]/50! bg-[#C8A86B]/20! text-[#F3DCA6]!';

function isActive(href, activePath) {
    if (href === PESERTA_DASHBOARD_HREF && ['/peserta', '/peserta/beranda'].includes(activePath)) {
        return true;
    }

    return activePath === href || activePath.startsWith(`${href}/`);
}

function navigationClasses(active, mobile = false) {
    return [
        mobile
            ? 'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm'
            : 'inline-flex items-center rounded-lg px-3 py-2 text-[13px]',
        'transition-all duration-200 active:scale-[0.97] active:bg-[#C8A86B]/15',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A86B]/50',
        active
            ? 'font-semibold text-[#FAF7F2]'
            : 'text-[#E4D2B7] transition-colors duration-200 hover:text-[#FAF7F2]',
    ].join(' ');
}

function accountItemClasses(danger = false) {
    return [
        'flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm',
        'transition-all duration-200 active:scale-[0.97]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A86B]/50',
        danger
            ? 'text-[#F2A69B] hover:bg-[#F2A69B]/15'
            : 'text-[#FAF7F2] hover:bg-[#C8A86B]/15',
    ].join(' ');
}

export default function PesertaLayout({
    children,
    title = 'Ruang Peserta',
    activePath = PESERTA_DASHBOARD_HREF,
    user = null,
    className = '',
    fluid = false,
}) {
    const sharedUser = usePage().props.auth?.user ?? null;
    const resolvedUser = sharedUser ?? user;
    const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
    const [isGrowthMenuOpen, setIsGrowthMenuOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const accountMenuRef = useRef(null);
    const growthMenuRef = useRef(null);

    useEffect(() => {
        if (! isAccountMenuOpen && ! isGrowthMenuOpen) {
            return;
        }

        const handleOutsideClick = (event) => {
            if (accountMenuRef.current && ! accountMenuRef.current.contains(event.target)) {
                setIsAccountMenuOpen(false);
            }

            if (growthMenuRef.current && ! growthMenuRef.current.contains(event.target)) {
                setIsGrowthMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);

        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, [isAccountMenuOpen, isGrowthMenuOpen]);

    const closeMobileMenu = () => setIsMobileMenuOpen(false);
    const growthIsActive = GROWTH_NAVIGATION.some((item) => isActive(item.href, activePath));
    const userName = resolvedUser?.name ?? 'Anggota GrowSpace';
    const userRole = resolvedUser?.role_label ?? resolvedUser?.role ?? 'Peserta GrowSpace';

    return (
        <>
            <Head title={title} />

            <div className="relative isolate flex min-h-screen flex-col bg-transparent text-[#38271F]">
                <header className="sticky top-0 z-40 relative overflow-visible border-b border-[#C8A86B]/35 bg-[#21130C]/88 backdrop-blur-md shadow-[0_10px_30px_rgba(12,6,3,0.45)]">
                    <FloralCornerFiligree position="left" />
                    <FloralCornerFiligree position="right" />

                    <div className="relative mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                        <Link
                            href={PESERTA_DASHBOARD_HREF}
                            className="inline-flex items-center gap-3 rounded-lg transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A86B]/50"
                        >
                            <SwanEmblem />
                            <span className="leading-tight">
                                <span className="block font-serif text-base font-semibold text-[#FAF7F2]">
                                    GrowSpace
                                </span>
                                <span className="block text-[10px] uppercase tracking-[0.18em] text-[#D8B46C]">
                                    Ruang Peserta
                                </span>
                            </span>
                        </Link>

                        <nav aria-label="Navigasi peserta" className="hidden items-center justify-center gap-1 lg:flex">
                            {NAVIGATION.map((item) => {
                                const active = isActive(item.href, activePath);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={navigationClasses(active)}
                                    >
                                        <span className="relative pb-1">
                                            {item.label}
                                            {active && (
                                                <span
                                                    aria-hidden="true"
                                                    className={ACTIVE_UNDERLINE}
                                                />
                                            )}
                                        </span>
                                    </Link>
                                );
                            })}

                            <div ref={growthMenuRef} className="relative">
                                <button
                                    type="button"
                                    onClick={() => setIsGrowthMenuOpen((open) => ! open)}
                                    aria-expanded={isGrowthMenuOpen}
                                    aria-haspopup="menu"
                                    className={navigationClasses(growthIsActive)}
                                >
                                    <span className="relative pb-1">
                                        Ruang Bertumbuh
                                        {growthIsActive && (
                                            <span
                                                aria-hidden="true"
                                                className={ACTIVE_UNDERLINE}
                                            />
                                        )}
                                    </span>
                                    <Icon
                                        name="chevron-down"
                                        className={`h-3.5 w-3.5 shrink-0 text-[#D8B46C] transition-transform duration-200 ${isGrowthMenuOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {isGrowthMenuOpen && (
                                    <div
                                        role="menu"
                                        aria-label="Menu ruang bertumbuh"
                                        className={`${PANEL_CLASSES} absolute left-1/2 top-full z-50 mt-2 w-52 -translate-x-1/2 rounded-2xl p-1.5`}
                                    >
                                        {GROWTH_NAVIGATION.map((item) => (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                role="menuitem"
                                                onClick={() => setIsGrowthMenuOpen(false)}
                                                className={accountItemClasses()}
                                            >
                                                <Icon
                                                    name={item.icon}
                                                    className={`h-4 w-4 shrink-0 ${isActive(item.href, activePath) ? 'text-[#F2D694]' : 'text-[#D8B46C]'}`}
                                                />
                                                {item.label}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </nav>

                        <div className="flex items-center gap-2">
                            <div ref={accountMenuRef} className="relative hidden lg:block">
                                <button
                                    type="button"
                                    onClick={() => setIsAccountMenuOpen((open) => ! open)}
                                    aria-expanded={isAccountMenuOpen}
                                    aria-haspopup="menu"
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#C8A86B]/40 bg-[#321F15]/85 px-2 py-1.5 text-left text-[#FAF7F2] shadow-inner transition-all duration-200 hover:bg-[#3E271B] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A86B]/50"
                                >
                                    <Avatar name={userName} size="sm" className={AVATAR_CLASSES} />
                                    <span className="max-w-[9rem] truncate text-xs font-medium text-[#FAF7F2]">
                                        {userName}
                                    </span>
                                    <Icon
                                        name="chevron-down"
                                        className={`h-4 w-4 shrink-0 text-[#D8B46C] transition-transform duration-200 ${isAccountMenuOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {isAccountMenuOpen && (
                                    <div
                                        role="menu"
                                        aria-label="Menu akun peserta"
                                        className={`${PANEL_CLASSES} absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl p-1.5`}
                                    >
                                        <div className="border-b border-[#C8A86B]/25 px-3 py-2">
                                            <p className="truncate text-xs font-medium text-[#FAF7F2]">{userName}</p>
                                            <p className="truncate text-[10px] text-[#D8B46C]">{userRole}</p>
                                        </div>
                                        <Link
                                            href="/peserta/profile"
                                            role="menuitem"
                                            onClick={() => setIsAccountMenuOpen(false)}
                                            className={`${accountItemClasses()} mt-1`}
                                        >
                                            <Icon name="user" className="h-4 w-4 shrink-0 text-[#D8B46C]" />
                                            Profil Saya
                                        </Link>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={() => {
                                                setIsAccountMenuOpen(false);
                                                router.post('/logout');
                                            }}
                                            className={accountItemClasses(true)}
                                        >
                                            <Icon name="logout" className="h-4 w-4 shrink-0 text-[#F2A69B]" />
                                            Keluar
                                        </button>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsMobileMenuOpen((open) => ! open)}
                                aria-expanded={isMobileMenuOpen}
                                aria-label={isMobileMenuOpen ? 'Tutup menu peserta' : 'Buka menu peserta'}
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#C8A86B]/40 text-[#E4D2B7] transition-all duration-200 hover:bg-[#C8A86B]/15 hover:text-[#FAF7F2] active:scale-[0.97] lg:hidden"
                            >
                                <Icon name={isMobileMenuOpen ? 'x' : 'menu'} className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {isMobileMenuOpen && (
                        <div className={`${PANEL_CLASSES} absolute inset-x-0 top-full z-40 p-3 lg:hidden`}>
                            <nav aria-label="Navigasi peserta seluler" className="space-y-1">
                                {NAVIGATION.map((item) => {
                                    const active = isActive(item.href, activePath);

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={closeMobileMenu}
                                            className={navigationClasses(active, true)}
                                        >
                                            <Icon
                                                name={item.icon}
                                                className={`h-4 w-4 shrink-0 ${active ? 'text-[#F2D694]' : 'text-[#D8B46C]'}`}
                                            />
                                            <span>{item.label}</span>
                                            {active && (
                                                <span
                                                    aria-hidden="true"
                                                    className={MOBILE_ACTIVE_UNDERLINE}
                                                />
                                            )}
                                        </Link>
                                    );
                                })}

                                <div className="border-t border-[#C8A86B]/25 px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D8B46C]">
                                    Ruang Bertumbuh
                                </div>
                                {GROWTH_NAVIGATION.map((item) => {
                                    const active = isActive(item.href, activePath);

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={closeMobileMenu}
                                            className={navigationClasses(active, true)}
                                        >
                                            <Icon
                                                name={item.icon}
                                                className={`h-4 w-4 shrink-0 ${active ? 'text-[#F2D694]' : 'text-[#D8B46C]'}`}
                                            />
                                            <span>{item.label}</span>
                                            {active && (
                                                <span
                                                    aria-hidden="true"
                                                    className={MOBILE_ACTIVE_UNDERLINE}
                                                />
                                            )}
                                        </Link>
                                    );
                                })}
                            </nav>

                            <div className="mt-3 border-t border-[#C8A86B]/25 pt-3">
                                <div className="mb-2 flex items-center gap-2 px-3">
                                    <Avatar name={userName} size="sm" className={AVATAR_CLASSES} />
                                    <span className="min-w-0 leading-tight">
                                        <span className="block truncate text-xs font-medium text-[#FAF7F2]">
                                            {userName}
                                        </span>
                                        <span className="block truncate text-[10px] text-[#D8B46C]">
                                            {userRole}
                                        </span>
                                    </span>
                                </div>
                                <Link
                                    href="/peserta/profile"
                                    onClick={closeMobileMenu}
                                    className={navigationClasses(isActive('/peserta/profile', activePath), true)}
                                >
                                    <Icon name="user" className="h-4 w-4 shrink-0 text-[#D8B46C]" />
                                    Profil Saya
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => {
                                        closeMobileMenu();
                                        router.post('/logout');
                                    }}
                                    className={`${accountItemClasses(true)} cursor-pointer`}
                                >
                                    <Icon name="logout" className="h-4 w-4 shrink-0 text-[#F2A69B]" />
                                    Keluar
                                </button>
                            </div>
                        </div>
                    )}
                </header>

                <main
                    className={[
                        fluid
                            ? 'relative z-10 w-full flex-1'
                            : 'relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 md:py-8 lg:px-8',
                        className,
                    ].join(' ').trim()}
                >
                    <FlashNotice />
                    {children}
                </main>

                <CommunityFooter role="peserta" className="relative z-10" />
            </div>
        </>
    );
}
