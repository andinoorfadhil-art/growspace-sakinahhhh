import { Link } from '@inertiajs/react';
import Badge from '../Atoms/Badge';
import Icon from '../Atoms/Icon';

const DEFAULT_COLUMNS = [
    {
        title: 'Jelajahi',
        links: [
            { label: 'Beranda', href: '/' },
            { label: 'Kegiatan', href: '/events' },
            { label: 'Artikel', href: '/articles' },
        ],
    },
    {
        title: 'Komunitas',
        links: [
            { label: 'Tentang Kami', href: '/#komunitas' },
            { label: 'Gabung GrowSpace', href: '/register' },
            { label: 'Masuk', href: '/login' },
        ],
    },
];

const DEFAULT_SOCIALS = [
    { label: 'Instagram', href: '#', icon: 'heart' },
    { label: 'YouTube', href: '#', icon: 'book-open' },
    { label: 'Diskusi', href: '#', icon: 'message-square' },
];

export default function SiteFooter({
    brand = 'GrowSpace',
    subBrand = 'Sakinah Jambi',
    description = 'Ruang tumbuh untuk keluarga Muslimah: ilmu, kegiatan, dan cerita yang meneduhkan.',
    columns = DEFAULT_COLUMNS,
    socials = DEFAULT_SOCIALS,
    className = '',
}) {
    const year = new Date().getFullYear();

    return (
        <footer className={`border-t border-taupe/25 bg-ivory-light ${className}`.trim()}>
            <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-4">
                <div className="space-y-4 md:col-span-2">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                            <Icon name="sparkles" className="h-5 w-5" />
                        </span>
                        <span className="leading-tight">
                            <span className="block font-serif text-xl font-semibold text-espresso">
                                {brand}
                            </span>
                            <span className="block text-[10px] uppercase tracking-[0.18em] text-taupe">
                                {subBrand}
                            </span>
                        </span>
                    </Link>

                    <p className="max-w-md text-sm leading-relaxed text-mocha/85">
                        {description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="gold">Komunitas Muslimah</Badge>
                        <Badge variant="sand">Sakinah Jambi</Badge>
                    </div>
                </div>

                {columns.map((column) => (
                    <div key={column.title}>
                        <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-mocha">
                            {column.title}
                        </h3>
                        <ul className="space-y-2.5">
                            {column.links.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-taupe transition-colors duration-200 hover:text-espresso"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="border-t border-sand/70">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-5 text-xs text-taupe sm:flex-row">
                    <p>© {year} {brand}. Dibangun dengan sakinah.</p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        {socials.map((social) => (
                            <a
                                key={social.label}
                                href={social.href}
                                className="inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-espresso"
                            >
                                <Icon name={social.icon} className="h-3.5 w-3.5" />
                                {social.label}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
