import { Link, router } from '@inertiajs/react';
import Avatar from '../Atoms/Avatar';
import Button from '../Atoms/Button';
import Icon from '../Atoms/Icon';
import Dropdown from '../Molecules/Dropdown';
import SearchBar from '../Molecules/SearchBar';

const DEFAULT_NAVIGATION = [
    { label: 'Beranda', href: '/' },
    { label: 'Kegiatan', href: '/events' },
    { label: 'Artikel', href: '/articles' },
    { label: 'Tentang', href: '/#komunitas' },
];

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
    activePath = '/',
    user = null,
    userItems = null,
    showSearch = false,
    className = '',
}) {
    const isActive = (href) =>
        href === '/'
            ? activePath === '/'
            : activePath === href || activePath.startsWith(`${href}/`);

    return (
        <header
            className={`sticky top-0 z-30 border-b border-taupe/20 bg-ivory/90 backdrop-blur ${className}`.trim()}
        >
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
                <Link href="/" className="group flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold transition-colors duration-300 group-hover:bg-gold/20">
                        <Icon name="sparkles" className="h-5 w-5" />
                    </span>
                    <span className="leading-tight">
                        <span className="block font-serif text-lg font-semibold text-espresso">
                            {brand}
                        </span>
                        <span className="block text-[10px] uppercase tracking-[0.18em] text-taupe">
                            {subBrand}
                        </span>
                    </span>
                </Link>

                <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
                    {navigation.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={[
                                'text-sm transition-colors duration-200',
                                isActive(item.href)
                                    ? 'font-semibold text-espresso'
                                    : 'text-mocha hover:text-espresso',
                            ].join(' ')}
                        >
                            {item.label}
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
                                    <Avatar name={user.name ?? 'Muslimah Sakinah'} size="sm" />
                                    <span className="hidden max-w-32 truncate sm:inline">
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
                            <Button href="/login" variant="ghost" size="sm">
                                Masuk
                            </Button>
                            <Button href="/register" variant="gold" size="sm">
                                Gabung
                            </Button>
                        </div>
                    )}

                    <div className="md:hidden">
                        <Dropdown
                            trigger={<Icon name="menu" className="h-4 w-4" />}
                            items={navigation}
                            align="right"
                            ariaLabel="Navigasi utama"
                        />
                    </div>
                </div>
            </div>
        </header>
    );
}
