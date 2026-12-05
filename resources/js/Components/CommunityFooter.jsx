import { Link, usePage } from '@inertiajs/react';
import Icon from './Atoms/Icon';
import { SwanEmblem } from './NavbarOrnaments';

const NAVIGATION_BY_ROLE = {
    public: {
        home: '/',
        links: [
            { label: 'Beranda', href: '/' },
            { label: 'Kegiatan', href: '/events' },
            { label: 'Pustaka', href: '/articles' },
            { label: 'Galeri', href: '/galeri' },
        ],
    },
    peserta: {
        home: '/peserta/dashboard',
        links: [
            { label: 'Beranda', href: '/peserta/dashboard' },
            { label: 'Kegiatan', href: '/events' },
            { label: 'Pustaka', href: '/articles' },
            { label: 'Galeri', href: '/galeri' },
        ],
    },
    admin: {
        home: '/admin/dashboard',
        links: [
            { label: 'Beranda', href: '/admin/dashboard' },
            { label: 'Kegiatan', href: '/admin/events' },
            { label: 'Pustaka', href: '/admin/articles' },
            { label: 'Galeri', href: '/admin/galeri' },
        ],
    },
};

const HEADING_CLASSES =
    'mb-4 text-xs font-semibold tracking-[0.2em] text-[#D8B46C] uppercase';

const DEFAULT_INSTAGRAM_HANDLE = 'sakinah.jambi';

export default function CommunityFooter({ role = 'public', homeHref = null, className = '' }) {
    const year = new Date().getFullYear();
    const instagramHandle =
        String(usePage().props.settings?.instagram ?? '')
            .replace(/^@+/, '')
            .trim() || DEFAULT_INSTAGRAM_HANDLE;
    const navigation = NAVIGATION_BY_ROLE[role] ?? NAVIGATION_BY_ROLE.public;
    const resolvedHomeHref = homeHref ?? navigation.home;
    const links = navigation.links.map((link) =>
        link.label === 'Beranda' ? { ...link, href: resolvedHomeHref } : link,
    );

    return (
        <footer
            className={`border-t border-[#C8A86B]/30 bg-[#24150E] text-[#FAF7F2] ${className}`.trim()}
        >
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
                <div className="md:col-span-5">
                    <Link href={resolvedHomeHref} className="inline-flex items-center gap-3">
                        <SwanEmblem />
                        <span className="leading-tight">
                            <span className="block font-serif text-xl font-semibold text-[#FAF7F2]">
                                GrowSpace
                            </span>
                            <span className="block text-xs tracking-[0.2em] text-[#D8B46C] uppercase">
                                Sakinah Jambi
                            </span>
                        </span>
                    </Link>

                    <p className="mt-3 max-w-md text-sm leading-relaxed text-[#EADCC8]">
                        Ruang tumbuh untuk keluarga Muslimah: ilmu, kegiatan, dan cerita yang
                        meneduhkan.
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#C8A86B] px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#21130C] uppercase">
                            Komunitas Muslimah
                        </span>
                        <span className="rounded-full bg-[#D5C2AA] px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#21130C] uppercase">
                            Sakinah Jambi
                        </span>
                    </div>

                    <div className="mt-4 space-y-1 text-xs text-[#CBB79C]">
                        <p>Wilayah: Kota Jambi dan sekitarnya</p>
                        <p>Alamat: Jl. Jend. Sudirman No. 45, Jambi</p>
                    </div>
                </div>

                <div className="md:col-span-3">
                    <h3 className={HEADING_CLASSES}>Jelajahi</h3>
                    <ul className="space-y-2.5 text-sm text-[#EADCC8]">
                        {links.map((link) => (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    className="transition-colors duration-200 hover:text-[#FAF7F2]"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="md:col-span-4">
                    <h3 className={HEADING_CLASSES}>Hubungi Kami</h3>
                    <div className="space-y-3 text-sm text-[#EADCC8]">
                        <a
                            href="mailto:halo@growspace.test"
                            className="flex items-center gap-2 transition-colors duration-200 hover:text-[#FAF7F2]"
                        >
                            <Icon name="user" className="h-4 w-4 shrink-0 text-[#D8B46C]" />
                            halo@growspace.test
                        </a>
                        <a
                            href="https://wa.me/6281280001111"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 transition-colors duration-200 hover:text-[#FAF7F2]"
                        >
                            <Icon
                                name="message-square"
                                className="h-4 w-4 shrink-0 text-[#D8B46C]"
                            />
                            0812-8000-1111
                        </a>
                        <a
                            href={`https://instagram.com/${instagramHandle}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 transition-colors duration-200 hover:text-[#FAF7F2]"
                        >
                            <Icon name="instagram" className="h-4 w-4 shrink-0 text-[#D8B46C]" />
                            @{instagramHandle}
                        </a>
                        <p className="pt-2 text-xs leading-relaxed text-[#CBB79C]">
                            Visi: menjadi ruang aman bagi muslimah dan keluarga untuk bertumbuh
                            bersama dalam ilmu, kebersamaan, dan literasi yang menenangkan.
                        </p>
                    </div>
                </div>
            </div>

            <div className="border-t border-[#C8A86B]/20">
                <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-[#CBB79C] sm:px-6 lg:px-8">
                    © {year} GrowSpace Sakinah Jambi. Dibangun dengan sakinah.
                </div>
            </div>
        </footer>
    );
}
