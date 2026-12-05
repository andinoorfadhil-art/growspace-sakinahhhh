import { Link, router } from '@inertiajs/react';
import Avatar from '../Atoms/Avatar';
import Button from '../Atoms/Button';
import Icon from '../Atoms/Icon';
import {
    FloralCornerFiligree,
    SwanEmblem,
} from '../NavbarOrnaments';
import Dropdown from '../Molecules/Dropdown';
import SearchBar from '../Molecules/SearchBar';

const DEFAULT_NAVIGATION = [
    { label: 'Beranda', href: '/' },
    { label: 'Kegiatan', href: '/events' },
    { label: 'Pustaka', href: '/articles' },
    { label: 'Tentang', href: '/#komunitas' },
];

const ACTIVE_UNDERLINE =
    'absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-gradient-to-r from-[#C8A86B] via-[#F2D694] to-[#C8A86B] shadow-[0_0_8px_rgba(230,199,134,0.65)]';

const AVATAR_CLASSES =
    'border-[#C8A86B]/50! bg-[#C8A86B]/20! text-[#F3DCA6]!';

function buildUserItems(user) {
    const isAdmin = user?.role === 'admin';

    return [
        {
            label: 'Dashboard Saya',
            href: isAdmin ? '/admin/dashboard' : '/peserta/dashboard',
            icon: 'home',
        },
        {
            label: 'Profil Saya',
            href: isAdmin ? '/admin/profile' : '/peserta/profile',
            icon: 'user',
        },
        { key: 'separator', separator: true },
        {
            label: 'Keluar',
            icon: 'logout',
            variant: 'danger',
            onClick: () => router.post('/logout'),
        },
    ];
}

export default function SiteHeader({
    brand = 'GrowSpace',
    subBrand = 'Sakinah Jambi',
    navigation = DEFAULT_NAVIGATION,
    homeHref = null,
    activePath = '/',
    user = null,
    userItems = null,
    showSearch = false,
    className = '',
}) {
    const resolvedHomeHref =
        homeHref ??
        (user ? (user.role === 'admin' ? '/admin/dashboard' : '/peserta/dashboard') : '/');
    const resolvedNavigation = navigation.map((item) =>
        item.href === '/' ? { ...item, href: resolvedHomeHref } : item,
    );

    const isActive = (href) =>
        href === '/'
            ? activePath === '/'
            : activePath === href || activePath.startsWith(`${href}/`);

    const activeNavigationHref = resolvedNavigation.find((item) => isActive(item.href))?.href ?? null;

    return (
        <header
            className={`sticky top-0 z-30 relative overflow-visible border-b border-[#C8A86B]/35 bg-[#21130C]/88 backdrop-blur-md shadow-[0_10px_30px_rgba(12,6,3,0.45)] ${className}`.trim()}
        >
            <FloralCornerFiligree position="left" />
            <FloralCornerFiligree position="right" />

            <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
                <Link href={resolvedHomeHref} className="group flex items-center gap-3">
                    <SwanEmblem />
                    <span className="leading-tight">
                        <span className="block font-serif text-lg font-semibold text-[#FAF7F2]">
                            {brand}
                        </span>
                        <span className="block text-[10px] uppercase tracking-[0.18em] text-[#D8B46C]">
                            {subBrand}
                        </span>
                    </span>
                </Link>

                <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
                    {resolvedNavigation.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={[
                                'relative text-sm transition-all duration-200 active:scale-[0.97]',
                                isActive(item.href)
                                    ? 'font-semibold text-[#FAF7F2]'
                                    : 'text-[#E4D2B7] transition-colors duration-200 hover:text-[#FAF7F2]',
                            ].join(' ')}
                        >
                            {item.label}
                            {isActive(item.href) && (
                                <span
                                    aria-hidden="true"
                                    className={ACTIVE_UNDERLINE}
                                />
                            )}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-3">
                    {showSearch && (
                        <div className="hidden w-72 lg:block">
                            <SearchBar
                                id="header-search"
                                placeholder="Cari..."
                                searchLabel="Cari"
                                resetLabel="Reset"
                            />
                        </div>
                    )}

                    {user ? (
                        <Dropdown
                            trigger={
                                <span className="flex items-center gap-2">
                                    <Avatar
                                        name={user.name ?? 'Muslimah Sakinah'}
                                        size="sm"
                                        className={AVATAR_CLASSES}
                                    />
                                    <span className="hidden max-w-32 truncate text-[#FAF7F2] sm:inline">
                                        {user.name}
                                    </span>
                                </span>
                            }
                            items={userItems ?? buildUserItems(user)}
                            align="right"
                            ariaLabel="Menu akun"
                        />
                    ) : (
                        <div className="hidden items-center gap-2 sm:flex">
                            <Button href="/login" variant="ghost" size="sm" className="text-[#E4D2B7]! hover:bg-[#C8A86B]/15! hover:text-[#FAF7F2]!">
                                Masuk
                            </Button>
                            <Button href="/register" variant="gold" size="sm" className="border border-[#C8A86B]/50 bg-[#321F15]/85 text-[#F3DCA6]! shadow-inner hover:bg-[#3E271B]">
                                Gabung
                            </Button>
                        </div>
                    )}

                    <div className="md:hidden">
                        <Dropdown
                            trigger={<Icon name="menu" className="h-4 w-4" />}
                            items={resolvedNavigation}
                            activeHref={activeNavigationHref}
                            align="right"
                            ariaLabel="Navigasi utama"
                        />
                    </div>
                </div>
            </div>
        </header>
    );
}
