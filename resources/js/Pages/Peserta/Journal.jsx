import { useMemo, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import FormField from '../../Components/Molecules/FormField';
import SearchBar from '../../Components/Molecules/SearchBar';
import { presentJournal } from '../../Data/presenters';
import PesertaLayout from '../../Layouts/PesertaLayout';

const MOOD_VARIANTS = {
    Teduh: 'gold',
    Bersyukur: 'success',
    Terinspirasi: 'espresso',
    Terharu: 'mocha',
    Lelah: 'warning',
    Geliat: 'sand',
};

const JOURNAL_MOODS = [
    'Teduh',
    'Bersyukur',
    'Terinspirasi',
    'Terharu',
    'Lelah',
    'Geliat',
];

const JOURNAL_TOPICS = [
    'Ketenangan Ibadah',
    'Harmoni Keluarga',
    'Pengembangan Ilmu',
    'Kepedulian Sosial',
    'Kehidupan Sehari-hari',
];

const EMPTY_FORM = {
    title: '',
    mood: 'Teduh',
    topic: 'Kehidupan Sehari-hari',
    content: '',
};

function getToday() {
    return new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

function getTodayInput() {
    return new Date().toISOString().slice(0, 10);
}

export default function Journal({ entries: entriesProp = [] }) {
    const { auth, flash } = usePage().props;
    const form = useForm({
        ...EMPTY_FORM,
        entry_date: getTodayInput(),
    });
    const [editingId, setEditingId] = useState(null);
    const [query, setQuery] = useState('');
    const [topicFilter, setTopicFilter] = useState('Semua topik');
    const [selectedId, setSelectedId] = useState(null);
    const [error, setError] = useState('');

    const entries = useMemo(
        () => entriesProp.map((entry) => presentJournal(entry)).filter(Boolean),
        [entriesProp],
    );
    const topics = useMemo(() => ['Semua topik', ...JOURNAL_TOPICS], []);

    const filteredEntries = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();

        return entries.filter((entry) => {
            const matchesTopic =
                topicFilter === 'Semua topik' || entry.topic === topicFilter;
            const haystack = `${entry.title} ${entry.content} ${entry.mood}`.toLowerCase();

            return matchesTopic && (!normalizedQuery || haystack.includes(normalizedQuery));
        });
    }, [entries, query, topicFilter]);

    const selectedEntry = selectedId
        ? entries.find((entry) => entry.id === selectedId)
        : null;

    const updateField = (field) => (changeEvent) => {
        form.setData(field, changeEvent.target.value);
    };

    const resetForm = () => {
        form.reset();
        setEditingId(null);
        setError('');
    };

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        if (!form.data.title.trim() || !form.data.content.trim()) {
            setError('Judul dan isi refleksi wajib diisi sebelum disimpan.');
            return;
        }

        setError('');

        if (editingId) {
            form.put(`/peserta/journal/${editingId}`, {
                preserveScroll: true,
                onSuccess: resetForm,
            });

            return;
        }

        form.post('/peserta/journal', {
            preserveScroll: true,
            onSuccess: resetForm,
        });
    };

    const handleEdit = (entry) => {
        setEditingId(entry.id);
        setSelectedId(null);
        setError('');
        form.setData({
            title: entry.title,
            mood: entry.mood,
            topic: entry.topic,
            content: entry.content,
            entry_date: entry.entry_date,
        });
    };

    const handleDelete = (entry) => {
        if (!window.confirm(`Hapus catatan "${entry.title}" dari jurnalmu?`)) {
            return;
        }

        router.delete(`/peserta/journal/${entry.id}`, {
            preserveScroll: true,
        });
    };

    const titleError = error && !form.data.title.trim() ? error : form.errors.title;
    const contentError = error && form.data.title.trim() ? error : form.errors.content;

    return (
        <PesertaLayout
            title="Jurnal Refleksi"
            activePath="/peserta/journal"
        >
            <div className="space-y-8">
                {flash?.status && (
                    <div
                        role="status"
                        className="flex items-start gap-2 rounded-xl border border-[#B8CBB6] bg-[#E5ECE4] p-4 text-sm text-[#2F4A33]"
                    >
                        <Icon name="check-circle" className="mt-px h-4 w-4 shrink-0" />
                        <span>{flash.status}</span>
                    </div>
                )}

                <header className="space-y-3">
                    <Badge variant="gold">Ruang Bertumbuh</Badge>
                    <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                        Jurnal Refleksi
                    </h1>
                    <p className="max-w-3xl text-sm leading-relaxed text-mocha/85">
                        Tempat untuk menulis apa yang sedang terjadi, apa yang disyukuri, dan apa
                        yang ingin kamu perbaiki dengan pelan.
                    </p>
                </header>

                <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                    <div className="space-y-6">
                        {selectedEntry ? (
                            <article className="rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-10">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedId(null)}
                                >
                                    <Icon name="arrow-left" className="h-3.5 w-3.5" />
                                    Kembali ke daftar
                                </Button>

                                <div className="mt-6 flex flex-wrap items-center gap-2">
                                    <Badge variant={MOOD_VARIANTS[selectedEntry.mood] ?? 'sand'}>
                                        {selectedEntry.mood}
                                    </Badge>
                                    <Badge variant="sand">{selectedEntry.topic}</Badge>
                                    <span className="text-xs text-taupe">
                                        {selectedEntry.date}
                                    </span>
                                </div>

                                <h2 className="mt-5 font-serif text-3xl font-semibold leading-tight text-espresso sm:text-4xl">
                                    {selectedEntry.title}
                                </h2>

                                <div className="mt-7 h-px w-16 bg-gold" />

                                <p className="mt-7 whitespace-pre-line font-serif text-lg leading-9 text-mocha/90">
                                    {selectedEntry.content}
                                </p>

                                <p className="mt-10 border-t border-sand/70 pt-5 font-serif text-sm italic text-taupe">
                                    Ditulis oleh {auth?.user?.name ?? 'Sakinah'}
                                </p>
                            </article>
                        ) : (
                            <>
                                <div className="space-y-4 rounded-2xl border border-taupe/25 bg-ivory-light p-5 shadow-card">
                                    <SearchBar
                                        id="journal-search"
                                        value={query}
                                        onValueChange={setQuery}
                                        onReset={() => setQuery('')}
                                        placeholder="Cari judul atau isi refleksi..."
                                    />
                                    <div className="flex flex-wrap gap-2">
                                        {topics.map((item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => setTopicFilter(item)}
                                                className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                                            >
                                                <Badge
                                                    variant={
                                                        topicFilter === item ? 'espresso' : 'sand'
                                                    }
                                                >
                                                    {item}
                                                </Badge>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {filteredEntries.map((entry) => (
                                        <article
                                            key={entry.id}
                                            className="rounded-2xl border border-taupe/25 bg-ivory-light p-6 shadow-card transition-colors hover:border-gold/50"
                                        >
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge
                                                    variant={MOOD_VARIANTS[entry.mood] ?? 'sand'}
                                                >
                                                    {entry.mood}
                                                </Badge>
                                                <Badge variant="sand">{entry.topic}</Badge>
                                                <span className="text-[11px] text-taupe">
                                                    {entry.date}
                                                </span>
                                            </div>

                                            <h2 className="mt-4 font-serif text-2xl font-semibold text-espresso">
                                                {entry.title}
                                            </h2>
                                            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mocha/80">
                                                {entry.content}
                                            </p>

                                            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-sand/70 pt-4">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedId(entry.id)}
                                                    className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-gold transition-colors hover:text-mocha"
                                                >
                                                    Baca refleksi
                                                    <Icon name="arrow-right" className="h-3.5 w-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(entry)}
                                                    className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-mocha transition-colors hover:text-espresso"
                                                >
                                                    <Icon name="pencil" className="h-3.5 w-3.5" />
                                                    Sunting
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(entry)}
                                                    className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#7A3229] transition-colors hover:text-espresso"
                                                >
                                                    <Icon name="trash" className="h-3.5 w-3.5" />
                                                    Hapus
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>

                                {filteredEntries.length === 0 && (
                                    <div className="rounded-2xl border border-dashed border-taupe/40 bg-ivory-light px-6 py-14 text-center text-sm text-mocha">
                                        Belum ada catatan yang cocok dengan pencarian ini.
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    <aside className="h-fit rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card lg:sticky lg:top-24">
                        <div className="space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                {editingId ? 'Sunting catatan' : 'Tulis baru'}
                            </p>
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                {editingId ? 'Perbarui refleksimu' : 'Catatan hari ini'}
                            </h2>
                            <p className="text-xs text-mocha/80">
                                Tidak perlu panjang. Yang penting jujur.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                            <FormField
                                id="journal-title"
                                name="title"
                                label="Judul refleksi"
                                required
                                placeholder="Misalnya: Belajar sabar hari ini"
                                value={form.data.title}
                                onChange={updateField('title')}
                                error={titleError}
                            />

                            <FormField
                                id="journal-entry-date"
                                name="entry_date"
                                label="Tanggal refleksi"
                                type="date"
                                required
                                helper={editingId ? undefined : `Hari ini: ${getToday()}`}
                                value={form.data.entry_date}
                                onChange={updateField('entry_date')}
                                error={form.errors.entry_date}
                            />

                            <FormField
                                id="journal-mood"
                                name="mood"
                                label="Suasana hati"
                                as="select"
                                options={JOURNAL_MOODS.map((mood) => ({
                                    value: mood,
                                    label: mood,
                                }))}
                                value={form.data.mood}
                                onChange={updateField('mood')}
                            />

                            <FormField
                                id="journal-topic"
                                name="topic"
                                label="Topik"
                                as="select"
                                options={JOURNAL_TOPICS.map((topic) => ({
                                    value: topic,
                                    label: topic,
                                }))}
                                value={form.data.topic}
                                onChange={updateField('topic')}
                            />

                            <FormField
                                id="journal-content"
                                name="content"
                                label="Isi refleksi"
                                as="textarea"
                                required
                                rows={7}
                                placeholder="Tulis apa yang terjadi dan apa yang kamu rasakan..."
                                value={form.data.content}
                                onChange={updateField('content')}
                                error={contentError}
                            />

                            <Button
                                type="submit"
                                variant="gold"
                                size="md"
                                className="w-full"
                                disabled={form.processing}
                            >
                                {editingId ? 'Simpan perubahan' : 'Simpan catatan'}
                            </Button>

                            {editingId && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="w-full"
                                    onClick={resetForm}
                                >
                                    Batal sunting
                                </Button>
                            )}
                        </form>
                    </aside>
                </div>
            </div>
        </PesertaLayout>
    );
}
