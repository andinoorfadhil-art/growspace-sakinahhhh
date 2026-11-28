import { useMemo, useState } from 'react';
import Badge from '../Atoms/Badge';
import Icon from '../Atoms/Icon';
import EventCard from '../Molecules/EventCard';
import SearchBar from '../Molecules/SearchBar';

const GRID_CLASSES = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
};

export default function EventGrid({
    events = [],
    title = 'Kegiatan Komunitas',
    subtitle = 'Pilih pertemuan yang paling berkenan dan simpan tempatmu.',
    showSearch = true,
    columns = 3,
    className = '',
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

    return (
        <section className={`w-full ${className}`.trim()}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                    <h2 className="font-serif text-3xl font-semibold text-espresso">{title}</h2>
                    <p className="text-sm text-mocha/80">{subtitle}</p>
                </div>

                {showSearch && (
                    <SearchBar
                        id="event-search"
                        value={query}
                        onValueChange={setQuery}
                        onReset={() => setQuery('')}
                        placeholder="Cari kegiatan..."
                        className="w-full sm:max-w-sm"
                    />
                )}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                {categories.map((category) => (
                    <button
                        key={category}
                        type="button"
                        onClick={() => setActiveCategory(category)}
                        className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                    >
                        <Badge variant={activeCategory === category ? 'espresso' : 'sand'}>
                            {category}
                        </Badge>
                    </button>
                ))}
            </div>

            <div className={`mt-8 grid gap-6 ${GRID_CLASSES[columns] ?? GRID_CLASSES[3]}`}>
                {filteredEvents.map((event, index) => (
                    <EventCard key={event.id ?? index} event={event} />
                ))}
            </div>

            {filteredEvents.length === 0 && (
                <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-taupe/40 bg-ivory-light px-6 py-12 text-center">
                    <Icon name="search" className="h-6 w-6 text-taupe" />
                    <p className="text-sm text-mocha">Tidak ada kegiatan yang cocok dengan pencarianmu.</p>
                </div>
            )}
        </section>
    );
}
