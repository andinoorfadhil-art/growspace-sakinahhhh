import { Head, usePage } from '@inertiajs/react';
import SiteFooter from '../Components/Organisms/SiteFooter';
import SiteHeader from '../Components/Organisms/SiteHeader';

export default function PublicLayout({
    children,
    title = 'GrowSpace — Sakinah Jambi',
    activePath = '/',
    user = null,
    showHeaderSearch = false,
    className = '',
}) {
    const sharedUser = usePage().props.auth?.user ?? null;

    return (
        <>
            <Head title={title} />

            <div className="flex min-h-screen flex-col bg-ivory text-espresso">
                <SiteHeader
                    activePath={activePath}
                    user={sharedUser ?? user}
                    showSearch={showHeaderSearch}
                />

                <main className={`flex-1 ${className}`.trim()}>{children}</main>

                <SiteFooter />
            </div>
        </>
    );
}
