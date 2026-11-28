import { Link } from '@inertiajs/react';
import Avatar from '../Atoms/Avatar';
import Badge from '../Atoms/Badge';
import Icon from '../Atoms/Icon';
import CoverPlaceholder from './CoverPlaceholder';

const READ_LINK_CLASSES = [
    'inline-flex items-center gap-1.5 rounded-sm text-xs font-semibold',
    'uppercase tracking-[0.12em] text-gold transition-colors duration-300 hover:text-mocha',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70',
    'focus-visible:ring-offset-2 focus-visible:ring-offset-ivory',
].join(' ');

function formatReadingTime(value) {
    if (value === null || value === undefined || value === '') {
        return null;
    }

    return typeof value === 'number' ? `${value} menit baca` : value;
}

export default function ArticleCard({
    article = {},
    title,
    category,
    excerpt,
    cover,
    image,
    author,
    authorAvatar,
    date,
    readingTime,
    slug,
    href,
    className = '',
    ...props
}) {
    const data = article ?? {};
    const resolvedTitle = title ?? data.title ?? 'Artikel GrowSpace';
    const resolvedCategory = category ?? data.category ?? 'Artikel';
    const resolvedExcerpt =
        excerpt ?? data.excerpt ?? data.summary ?? 'Ringkasan artikel belum tersedia.';
    const resolvedCover =
        cover ?? image ?? data.cover_image_url ?? data.cover ?? data.image ?? null;
    const resolvedAuthor = author ?? data.author ?? 'Tim GrowSpace';
    const resolvedAuthorAvatar = authorAvatar ?? data.authorAvatar ?? null;
    const resolvedDate = date ?? data.date ?? null;
    const readingTimeLabel = formatReadingTime(
        readingTime ?? data.readingTime ?? data.read_time ?? null,
    );
    const resolvedSlug = slug ?? data.slug ?? null;
    const resolvedHref = href ?? data.href ?? (resolvedSlug ? `/articles/${resolvedSlug}` : '#');

    return (
        <article
            className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-taupe/25 bg-ivory-light shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial ${className}`.trim()}
            {...props}
        >
            <div className="h-60 w-full overflow-hidden border-b border-taupe/20 bg-sand/30">
                {resolvedCover ? (
                    <img
                        src={resolvedCover}
                        alt={resolvedTitle}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <CoverPlaceholder label={resolvedCategory} icon="book-open" />
                )}
            </div>

            <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="gold">{resolvedCategory}</Badge>
                    {readingTimeLabel && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-taupe">
                            <Icon name="clock" className="h-3.5 w-3.5" />
                            {readingTimeLabel}
                        </span>
                    )}
                </div>

                <div className="space-y-2">
                    <h3 className="font-serif text-xl leading-snug text-espresso transition-colors duration-300 group-hover:text-mocha">
                        {resolvedTitle}
                    </h3>
                    <p className="line-clamp-3 text-sm leading-relaxed text-mocha/85">
                        {resolvedExcerpt}
                    </p>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-sand/70 pt-4">
                    <div className="flex items-center gap-2.5">
                        <Avatar
                            name={resolvedAuthor}
                            src={resolvedAuthorAvatar}
                            size="sm"
                        />
                        <div className="text-xs">
                            <p className="font-medium text-espresso">{resolvedAuthor}</p>
                            {resolvedDate && (
                                <p className="mt-0.5 inline-flex items-center gap-1 text-taupe">
                                    <Icon name="calendar" className="h-3 w-3" />
                                    {resolvedDate}
                                </p>
                            )}
                        </div>
                    </div>

                    <Link href={resolvedHref} className={READ_LINK_CLASSES}>
                        Baca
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
