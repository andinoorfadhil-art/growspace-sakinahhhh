import { usePage } from '@inertiajs/react';
import Button from '../Atoms/Button';
import Icon from '../Atoms/Icon';

const DEFAULT_HERO_IMAGE = '/images/hero-kajian.jpg';
const DEFAULT_HERO_CAPTION = 'Majelis Ilmu & Kajian Muslimah · Sakinah Jambi';

function heroImageUrl(path) {
    if (!path) {
        return DEFAULT_HERO_IMAGE;
    }

    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }

    return `/storage/${path.replace(/^\/+/, '')}`;
}

const DEFAULT_HIGHLIGHTS = [
    { icon: 'book-open', label: 'Kajian & Ilmu' },
    { icon: 'users', label: 'Ukhuwah' },
    { icon: 'sparkles', label: 'Tumbuh bersama' },
];

export default function HeroSection({
    eyebrow = 'Ruang Tumbuh Keluarga Muslimah',
    title = 'Tumbuh pelan, tumbuh bersama.',
    description = 'Temukan kajian, cerita, dan pertemuan yang menghangatkan hari-harimu di GrowSpace Sakinah Jambi.',
    primaryAction = { label: 'Jelajahi kegiatan', href: '/events' },
    secondaryAction = { label: 'Baca artikel', href: '/articles' },
    highlights = DEFAULT_HIGHLIGHTS,
    className = '',
}) {
    const settings = usePage().props.settings ?? {};
    const heroImage = heroImageUrl(settings.hero_image);
    const heroCaption = settings.hero_image_caption || DEFAULT_HERO_CAPTION;

    return (
        <section
            className={`grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 ${className}`.trim()}
        >
            <div className="lg:col-span-7">
                <p className="text-xs uppercase tracking-[0.16em] text-[#E5D3B3]/80">
                    + {eyebrow}
                </p>

                <h1 className="mt-3 font-['Playfair_Display'] text-4xl font-bold leading-[1.12] text-[#F7EFE5] sm:text-5xl lg:text-[52px]">
                    {title}
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F5ECE0]/90 lg:text-lg">
                    {description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                    {primaryAction && (
                        <Button
                            href={primaryAction.href}
                            variant="gold"
                            size="md"
                            className="bg-[#F5EFE6]! text-[#38271F]! hover:bg-[#FAF7F2]!"
                        >
                            {primaryAction.label}
                            <Icon name="arrow-right" className="h-4 w-4" />
                        </Button>
                    )}
                    {secondaryAction && (
                        <Button
                            href={secondaryAction.href}
                            variant="outline"
                            size="md"
                            className="border-[#F5ECE0]/60! text-[#F5ECE0]! hover:border-[#F5ECE0]/90! hover:bg-[#F5ECE0]/10!"
                        >
                            {secondaryAction.label}
                        </Button>
                    )}
                </div>

                <p className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#E5D3B3]/80 sm:text-sm">
                    {highlights.map((highlight) => highlight.label).join(' · ')}
                </p>
            </div>

            <figure className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-[#D4AF37]/30">
                    <img
                        src={heroImage}
                        alt="Majelis ilmu dan kajian Muslimah Sakinah Jambi"
                        className="aspect-[4/3] w-full object-cover"
                        loading="lazy"
                    />
                </div>
                <figcaption className="mt-2 text-xs text-[#E5D3B3]/75">
                    {heroCaption}
                </figcaption>
            </figure>
        </section>
    );
}
