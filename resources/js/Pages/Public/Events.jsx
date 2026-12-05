import { useMemo, useState } from 'react';
import Badge from '../../Components/Atoms/Badge';
import Icon from '../../Components/Atoms/Icon';
import EventCard from '../../Components/Molecules/EventCard';
import SearchBar from '../../Components/Molecules/SearchBar';
import { presentEvent } from '../../Data/presenters';
import PublicLayout from '../../Layouts/PublicLayout';

const STATUSES = ['Semua status', 'Terbuka', 'Hampir penuh', 'Kuota penuh', 'Selesai'];

function FilterChip({ active, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-light"
        >
            <Badge variant={active ? 'espresso' : 'sand'}>{children}</Badge>
        </button>
    );
}

export default function Events({ events = [], myRegistrations = [] }) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('Semua');
    const [status, setStatus] = useState('Semua status');

    const { presentedEvents, categories } = useMemo(() => {
        const registrationsByEvent = myRegistrations.reduce((grouped, registration) => {
            grouped[registration.event_id] = registration;

            return grouped;
        }, {});
        const presented = events.map((event) => presentEvent(event, registrationsByEvent[event.id]));

        return {
            presentedEvents: presented,
            categories: ['Semua', ...Array.from(new Set(presented.map((event) => event.category)))],
        };
    }, [events, myRegistrations]);

    const filteredEvents = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return presentedEvents.filter((event) => {
            const matchesCategory = category === 'Semua' || event.category === category;
            const matchesStatus = status === 'Semua status' || event.status === status;
            const haystack = [
                event.title,
                event.category,
                event.speaker,
                event.location,
                event.summary,
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return (
                matchesCategory &&
                matchesStatus &&
                (!normalizedQuery || haystack.includes(normalizedQuery))
            );
        });
    }, [category, presentedEvents, query, status]);

    return (
        <PublicLayout title="Katalog Event">
            <div className="relative isolate w-full bg-[url('/images/kegiatan.jpg')] bg-cover bg-center bg-fixed bg-no-repeat">
                <div className="pointer-events-none absolute inset-0 bg-[#231712]/70" aria-hidden="true" />
                <div className="relative z-10 mx-auto max-w-7xl space-y-10 px-6 py-12">
                    <header className="space-y-3">
                        <Badge variant="gold">Katalog kegiatan</Badge>
                        <h1 className="font-serif text-4xl font-semibold text-[#FAF0D7] drop-shadow-[0_2px_6px_rgba(18,10,6,0.85)] sm:text-5xl">
                            Kegiatan &amp; Kajian Komunitas
                        </h1>
                        <p className="max-w-2xl text-sm leading-relaxed text-[#F3E2BE] drop-shadow-[0_1px_4px_rgba(18,10,6,0.8)]">
                            Pilih pertemuan yang paling berkenan. Setiap kegiatan dirancang untuk
                            menjadi ruang belajar, berkenalan, dan saling menguatkan di Jambi.
                        </p>
                    </header>

                    <div className="space-y-5 rounded-2xl border border-sand/60 bg-ivory-light growspace-glass-card p-5 shadow-card sm:p-6">
                        <SearchBar
                            id="events-search"
                            value={query}
                            onValueChange={setQuery}
                            onReset={() => setQuery('')}
                            placeholder="Cari judul, pemateri, atau lokasi..."
                        />

                        <div className="space-y-2">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                Kategori
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {categories.map((item) => (
                                    <FilterChip
                                        key={item}
                                        active={category === item}
                                        onClick={() => setCategory(item)}
                                    >
                                        {item}
                                    </FilterChip>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                Status kegiatan
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {STATUSES.map((item) => (
                                    <FilterChip
                                        key={item}
                                        active={status === item}
                                        onClick={() => setStatus(item)}
                                    >
                                        {item}
                                    </FilterChip>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredEvents.map((event) => (
                            <EventCard key={event.slug} event={event} />
                        ))}
                    </div>

                    {filteredEvents.length === 0 && (
                        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-sand/60 bg-ivory-light growspace-glass-card px-6 py-14 text-center">
                            <Icon name="search" className="h-6 w-6 text-taupe" />
                            <p className="text-sm text-mocha">
                                Belum ada kegiatan yang cocok dengan filter ini.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}

