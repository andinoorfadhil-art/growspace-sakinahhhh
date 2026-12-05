import { Link } from '@inertiajs/react';
import Badge from '../Atoms/Badge';
import Icon from '../Atoms/Icon';
import CoverPlaceholder from './CoverPlaceholder';
import { formatRupiah } from '../../Data/presenters';

const DETAIL_LINK_CLASSES = [
    'inline-flex items-center justify-center gap-2 rounded-full',
    'border border-sand/40 px-4 py-2 text-xs font-medium tracking-wide',
    'text-espresso transition-all duration-300 hover:border-gold hover:bg-sand/30',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70',
    'focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light',
].join(' ');

function getQuotaBadge(remaining) {
    if (remaining === null || remaining === undefined) {
        return null;
    }

    if (remaining <= 0) {
        return { variant: 'danger', label: 'Kuota penuh' };
    }

    if (remaining <= 5) {
        return { variant: 'warning', label: `Sisa ${remaining} kuota` };
    }

    return { variant: 'success', label: `Sisa ${remaining} kuota` };
}

export default function EventCard({
    event = {},
    title,
    category,
    summary,
    date,
    location,
    quotaRemaining,
    image,
    slug,
    href,
    badgeVariant = 'sand',
    className = '',
    ...props
}) {
    const data = event ?? {};
    const resolvedTitle = title ?? data.title ?? 'Kegiatan komunitas';
    const resolvedCategory = category ?? data.category ?? 'Komunitas';
    const resolvedSummary =
        summary ?? data.summary ?? data.excerpt ?? 'Ringkasan kegiatan belum tersedia.';
    const resolvedDate = date ?? data.date ?? null;
    const resolvedLocation = location ?? data.location ?? null;
    const remaining = quotaRemaining ?? data.quotaRemaining ?? data.seatsLeft ?? null;
    const quota = getQuotaBadge(remaining);
    const resolvedSlug = slug ?? data.slug ?? null;
    const resolvedImage =
        image ?? data.cover_image_url ?? data.image ?? data.poster ?? null;
    const resolvedHref = href ?? data.href ?? (resolvedSlug ? `/events/${resolvedSlug}` : '#');

    return (
        <article
            className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-sand/60 bg-ivory-light growspace-glass-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial ${className}`.trim()}
            {...props}
        >
            <div className="h-60 w-full overflow-hidden border-b border-sand/40 bg-sand/30">
                {resolvedImage ? (
                    <img
                        src={resolvedImage}
                        alt={resolvedTitle}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <CoverPlaceholder label={resolvedCategory} icon="sparkles" />
                )}
            </div>

            <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={badgeVariant}>{resolvedCategory}</Badge>
                    {quota && <Badge variant={quota.variant}>{quota.label}</Badge>}
                    <Badge variant={(data.biayaPendaftaran ?? data.biaya_pendaftaran ?? 0) > 0 ? 'gold' : 'success'}>
                        Biaya Pendaftaran: {data.biayaLabel ?? formatRupiah(data.biayaPendaftaran ?? data.biaya_pendaftaran ?? 0)}
                    </Badge>
                </div>

                <div className="space-y-2">
                    <h3 className="font-serif text-xl leading-snug text-espresso transition-colors duration-300 group-hover:text-mocha">
                        {resolvedTitle}
                    </h3>
                    <p className="line-clamp-3 text-sm leading-relaxed text-mocha/85">
                        {resolvedSummary}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-mocha">
                    {resolvedDate && (
                        <span className="inline-flex items-center gap-1.5">
                            <Icon name="calendar" className="h-4 w-4 text-taupe" />
                            {resolvedDate}
                        </span>
                    )}
                    {resolvedLocation && (
                        <span className="inline-flex items-center gap-1.5">
                            <Icon name="map-pin" className="h-4 w-4 text-taupe" />
                            {resolvedLocation}
                        </span>
                    )}
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-sand/70 pt-4">
                    <span className="text-[11px] uppercase tracking-[0.14em] text-taupe">
                        Kegiatan komunitas
                    </span>
                    <Link href={resolvedHref} className={DETAIL_LINK_CLASSES}>
                        Detail
                        <Icon
                            name="arrow-right"
                            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        />
                    </Link>
                </div>
            </div>
        </article>
    );
}

