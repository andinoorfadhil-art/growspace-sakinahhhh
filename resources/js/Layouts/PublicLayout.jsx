import { Head, usePage } from '@inertiajs/react';
import CommunityFooter from '../Components/CommunityFooter';
import FlashNotice from '../Components/FlashNotice';
import SiteHeader from '../Components/Organisms/SiteHeader';

const PUBLIC_NAVIGATION = [
    { label: 'Beranda', href: '/' },
    { label: 'Kegiatan', href: '/events' },
    { label: 'Pustaka', href: '/articles' },
    { label: 'Galeri', href: '/galeri' },
    { label: 'Tentang', href: '/#komunitas' },
];

function homeHrefForUser(user) {
    if (! user) {
        return '/';
    }

    return user.role === 'admin' ? '/admin/dashboard' : '/peserta/dashboard';
}

export default function PublicLayout({
    children,
    title = 'GrowSpace — Sakinah Jambi',
    activePath = '/',
    user = null,
    showHeaderSearch = false,
    showFooter = true,
    className = '',
}) {
    const sharedUser = usePage().props.auth?.user ?? null;
    const resolvedUser = sharedUser ?? user;
    const homeHref = homeHrefForUser(resolvedUser);
    const navigation = PUBLIC_NAVIGATION.map((item) =>
        item.href === '/' ? { ...item, href: homeHref } : item,
    );

    return (
        <>
            <Head title={title} />

            <div className="relative isolate flex min-h-screen flex-col bg-transparent text-espresso">
                <SiteHeader
                    navigation={navigation}
                    homeHref={homeHref}
                    activePath={activePath}
                    user={resolvedUser}
                    showSearch={showHeaderSearch}
                />

                <main className={`relative z-10 flex-1 ${className}`.trim()}>
                    <FlashNotice className="max-w-7xl px-4 pt-6 sm:px-6 lg:px-8" />
                    {children}
                </main>

                {showFooter && (
                    <CommunityFooter
                        role="public"
                        homeHref={homeHref}
                        className="relative z-10"
                    />
                )}
            </div>
        </>
    );
}
