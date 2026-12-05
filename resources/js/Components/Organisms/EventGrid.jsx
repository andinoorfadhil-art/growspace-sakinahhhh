import { useMemo, useState } from 'react';
import Badge from '../Atoms/Badge';
import Button from '../Atoms/Button';
import Icon from '../Atoms/Icon';
import EventCard from '../Molecules/EventCard';
import SearchBar from '../Molecules/SearchBar';

const GRID_CLASSES = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
};

export default function EventGrid({
    events = [],
    title = 'Kegiatan Komunitas',
    subtitle = 'Pilih pertemuan yang paling berkenan dan simpan tempatmu.',
    showSearch = true,
    columns = 3,
    maxItems = null,
    showAllLink = false,
    allEventsHref = '/events',
    className = '',
    activeBadgeVariant = 'espresso',
    headingClassName = 'text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)]',
    subtitleClassName = 'text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]',
    cardClassName = '',
    searchResetClassName = 'rounded-full bg-[#24150E]/35! px-3! py-1.5! text-[#F3E2BE]! transition-colors hover:bg-[#24150E]/55! hover:text-[#FAF0D7]!',
    actionClassName = 'border-[#E8CFA0]/80! text-[#FAF0D7]! bg-[#24150E]/45! backdrop-blur-xs hover:bg-[#FAF0D7]! hover:text-[#38271F]! transition-colors',
}) {
    const [query, setQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('Semua');

    const categories = useMemo(
        () => ['Semua', ...Array.from(new Set(events.map((event) => event.category ?? 'Komunitas')))],
        [events],
    );

    const filteredEvents = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return events.filter((event) => {
            const category = event.category ?? 'Komunitas';
            const matchesCategory = activeCategory === 'Semua' || category === activeCategory;
            const haystack = [event.title, event.summary, event.location]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return matchesCategory && (!normalizedQuery || haystack.includes(normalizedQuery));
        });
    }, [activeCategory, events, query]);

    const visibleEvents = maxItems ? filteredEvents.slice(0, maxItems) : filteredEvents;

    return (
        <section className={`w-full ${className}`.trim()}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                    <h2 className={`font-serif text-3xl font-semibold ${headingClassName}`.trim()}>{title}</h2>
                    <p className={`text-sm ${subtitleClassName}`.trim()}>{subtitle}</p>
                </div>

                {showSearch && (
                    <SearchBar
                        id="event-search"
                        value={query}
                        onValueChange={setQuery}
                        onReset={() => setQuery('')}
                        placeholder="Cari kegiatan..."
                        className="w-full sm:max-w-sm"
                        resetClassName={searchResetClassName}
                    />
                )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                {categories.map((category) => (
                    <button
                        key={category}
                        type="button"
                        onClick={() => setActiveCategory(category)}
                        className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light"
                    >
                        <Badge variant={activeCategory === category ? activeBadgeVariant : 'sand'}>
                            {category}
                        </Badge>
                    </button>
                ))}
            </div>

            <div className={`mt-8 grid gap-6 ${GRID_CLASSES[columns] ?? GRID_CLASSES[3]}`}>
                {visibleEvents.map((event, index) => (
                    <EventCard key={event.id ?? index} event={event} className={cardClassName} />
                ))}
            </div>

            {filteredEvents.length === 0 && (
                <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-sand/60 bg-ivory-light growspace-glass-card px-6 py-12 text-center">
                    <Icon name="search" className="h-6 w-6 text-taupe" />
                    <p className="text-sm text-mocha">Tidak ada kegiatan yang cocok dengan pencarianmu.</p>
                </div>
            )}

            {showAllLink && filteredEvents.length > 0 && (
                <div className="mt-8 flex justify-center sm:justify-start">
                    <Button href={allEventsHref} variant="outline" size="sm" className={actionClassName}>
                        Lihat semua kegiatan
                        <Icon name="arrow-right" className="h-3.5 w-3.5" />
                    </Button>
                </div>
            )}
        </section>
    );
}

