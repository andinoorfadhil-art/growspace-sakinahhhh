import { useEffect, useRef, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import CoverPlaceholder from '../../Components/Molecules/CoverPlaceholder';
import FormField from '../../Components/Molecules/FormField';
import Modal from '../../Components/Molecules/Modal';
import SearchBar from '../../Components/Molecules/SearchBar';
import { presentArticle, storageUrl } from '../../Data/presenters';
import AdminLayout from '../../Layouts/AdminLayout';

const MAX_COVER_SIZE_BYTES = 5 * 1024 * 1024;
const COVER_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function coverFileError(file) {
    if (!file) {
        return '';
    }

    if (!COVER_MIME_TYPES.includes(file.type)) {
        return 'Format sampul harus JPG, PNG, atau WebP.';
    }

    if (file.size > MAX_COVER_SIZE_BYTES) {
        return 'Ukuran sampul maksimal 5 MB.';
    }

    return '';
}

const STATUS_FILTERS = [
    { value: '', label: 'Semua status' },
    { value: 'Terbit', label: 'Terbit' },
    { value: 'Draf', label: 'Draf' },
];

const STATUS_OPTIONS = [
    { value: 'published', label: 'Terbit' },
    { value: 'draft', label: 'Draf' },
];

const EMPTY_FORM = {
    title: '',
    category: 'Keluarga',
    status: 'draft',
    read_time: '5',
    summary: '',
    content: '',
    cover_image: '',
};

export default function Articles({ articles = [] }) {
    const flash = usePage().props.flash;
    const form = useForm({ ...EMPTY_FORM });
    const [query, setQuery] = useState('');
    const [topicFilter, setTopicFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [editorOpen, setEditorOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [existingCover, setExistingCover] = useState(null);
    const [previewArticle, setPreviewArticle] = useState(null);
    const errorRef = useRef(null);
    const errorMessages = Object.values(form.errors).filter(Boolean);
    const errorKey = errorMessages.join('|');

    useEffect(() => {
        if (editorOpen && errorKey) {
            errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [editorOpen, errorKey]);

    const articleList = articles.map((article) => presentArticle(article));
    const topics = [...new Set(articleList.map((article) => article.category))].sort();
    const topicFilters = [
        { value: '', label: 'Semua topik' },
        ...topics.map((topic) => ({ value: topic, label: topic })),
    ];
    const filteredArticles = articleList.filter((article) => {
        const needle = query.trim().toLowerCase();
        const matchesQuery =
            !needle ||
            [article.title, article.summary, article.author]
                .join(' ')
                .toLowerCase()
                .includes(needle);
        const matchesTopic = !topicFilter || article.category === topicFilter;
        const matchesStatus = !statusFilter || article.status === statusFilter;

        return matchesQuery && matchesTopic && matchesStatus;
    });

    const publishedCount = articleList.filter((article) => article.status === 'Terbit').length;
    const draftCount = articleList.length - publishedCount;
    const coverPreview =
        typeof form.data.cover_image === 'string' && form.data.cover_image
            ? storageUrl(form.data.cover_image)
            : existingCover;

    const resetFilters = () => {
        setQuery('');
        setTopicFilter('');
        setStatusFilter('');
    };

    const openCreateEditor = () => {
        setEditingId(null);
        setExistingCover(null);
        form.reset();
        form.clearErrors();
        setEditorOpen(true);
    };

    const openEditEditor = (article) => {
        setEditingId(article.id);
        setExistingCover(article.cover_image_url ?? storageUrl(article.cover_image));
        form.setData({
            title: article.title,
            category: article.category,
            status: article.rawStatus,
            read_time: String(article.read_time ?? article.readingTime ?? ''),
            summary: article.summary,
            content: (article.content ?? '').split(/\n+/).join('\n\n'),
            cover_image: '',
        });
        form.clearErrors();
        setEditorOpen(true);
    };

    const updateField = (field) => (changeEvent) => {
        form.setData(field, changeEvent.target.value);
    };

    const handleCoverChange = (changeEvent) => {
        const file = changeEvent.target.files?.[0] ?? null;
        const error = coverFileError(file);

        form.setData('cover_image', file);

        if (error) {
            form.setError('cover_image', error);
        } else {
            form.clearErrors('cover_image');
        }
    };

    const transformPayload = (data, withMethod = false) => {
        const payload = { ...data };

        if (!(payload.cover_image instanceof File)) {
            delete payload.cover_image;
        }

        if (withMethod) {
            payload._method = 'put';
        }

        return payload;
    };

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        if (form.processing) {
            return;
        }

        const coverError = coverFileError(form.data.cover_image);
        if (coverError) {
            form.setError('cover_image', coverError);
            return;
        }

        if (editingId) {
            form.transform((data) => transformPayload(data, true));
            form.post(`/admin/articles/${editingId}`, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setEditorOpen(false),
            });

            return;
        }

        form.transform((data) => transformPayload(data));
        form.post('/admin/articles', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setEditorOpen(false);
                form.reset();
            },
        });
    };

    const toggleStatus = (article) => {
        router.put(
            `/admin/articles/${article.id}`,
            {
                title: article.title,
                category: article.category,
                read_time: article.read_time ?? article.readingTime,
                summary: article.summary,
                content: article.content,
                status: article.rawStatus === 'published' ? 'draft' : 'published',
            },
            { preserveScroll: true },
        );
    };

    const handleDelete = (article) => {
        if (!window.confirm(`Hapus artikel "${article.title}"?`)) {
            return;
        }

        router.delete(`/admin/articles/${article.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Manajemen Artikel | GrowSpace"
            activePath="/admin/articles"
        >
            <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-3">
                        <Badge variant="gold">Artikel pembinaan</Badge>
                        <h1 className="font-serif text-3xl font-semibold text-espresso sm:text-4xl">
                            Manajemen Artikel
                        </h1>
                        <p className="text-sm text-mocha/85">
                            Tulis, sunting, dan atur status publikasi artikel pembinaan untuk
                            komunitas.
                        </p>
                    </div>

                    <Button variant="gold" size="sm" onClick={openCreateEditor}>
                        <Icon name="plus" className="h-3.5 w-3.5" />
                        Tulis artikel
                    </Button>
                </header>

                {flash?.status && (
                    <div
                        role="status"
                        className="rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success"
                    >
                        {flash.status}
                    </div>
                )}

                <section className="grid gap-4 sm:grid-cols-3">
                    {[
                        { label: 'Total artikel', value: articleList.length, icon: 'book-open' },
                        { label: 'Sudah terbit', value: publishedCount, icon: 'check-circle' },
                        { label: 'Draf', value: draftCount, icon: 'file-text' },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-taupe/25 bg-ivory-light p-5 shadow-card"
                        >
                            <div>
                                <p className="text-xs text-taupe">{item.label}</p>
                                <p className="mt-1 font-serif text-3xl text-espresso">
                                    {item.value}
                                </p>
                            </div>
                            <Icon name={item.icon} className="h-6 w-6 text-gold" />
                        </div>
                    ))}
                </section>

                <section className="space-y-5 rounded-3xl border border-taupe/25 bg-ivory-light p-6 shadow-card sm:p-8">
                    <SearchBar
                        id="admin-article-search"
                        value={query}
                        onValueChange={setQuery}
                        onReset={resetFilters}
                        placeholder="Cari judul, ringkasan, atau penulis artikel..."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-article-topic-filter"
                            name="topicFilter"
                            label="Filter topik"
                            as="select"
                            options={topicFilters}
                            value={topicFilter}
                            onChange={(changeEvent) => setTopicFilter(changeEvent.target.value)}
                        />
                        <FormField
                            id="admin-article-status-filter"
                            name="statusFilter"
                            label="Filter status"
                            as="select"
                            options={STATUS_FILTERS}
                            value={statusFilter}
                            onChange={(changeEvent) => setStatusFilter(changeEvent.target.value)}
                        />
                    </div>
                </section>

                <section className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-serif text-2xl font-semibold text-espresso">
                            Daftar artikel
                        </h2>
                        <span className="text-xs text-taupe">
                            {filteredArticles.length} dari {articleList.length} artikel
                        </span>
                    </div>

                    {filteredArticles.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-taupe/40 bg-ivory-light p-10 text-center text-sm text-taupe">
                            Tidak ada artikel yang cocok dengan pencarian ini.
                        </div>
                    ) : (
                        <div className="grid gap-4 xl:grid-cols-2">
                            {filteredArticles.map((article) => (
                                <article
                                    key={article.id}
                                    className="flex h-full flex-col overflow-hidden rounded-3xl border border-taupe/25 bg-ivory-light shadow-card"
                                >
                                    <div className="h-72 w-full overflow-hidden border-b border-taupe/20 bg-sand/30">
                                        {article.cover_image_url ? (
                                            <img
                                                src={article.cover_image_url}
                                                alt={article.title}
                                                className="h-full w-full object-cover object-center"
                                            />
                                        ) : (
                                            <CoverPlaceholder
                                                label={article.category}
                                                icon="book-open"
                                            />
                                        )}
                                    </div>

                                    <div className="flex flex-1 flex-col gap-4 p-6">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="ivory">{article.category}</Badge>
                                            <Badge
                                                variant={
                                                    article.status === 'Terbit'
                                                        ? 'success'
                                                        : 'warning'
                                                }
                                            >
                                                {article.status}
                                            </Badge>
                                            <span className="text-[11px] text-taupe">
                                                {article.readingTime} menit baca
                                            </span>
                                        </div>

                                        <div className="space-y-2">
                                            <h3 className="font-serif text-xl font-semibold text-espresso">
                                                {article.title}
                                            </h3>
                                            <p className="text-sm leading-relaxed text-mocha/85">
                                                {article.summary}
                                            </p>
                                        </div>

                                        <p className="text-[11px] text-taupe">
                                            {article.author} · {article.date} · #{article.slug}
                                        </p>

                                        <div className="mt-auto flex flex-wrap gap-2 border-t border-sand/70 pt-4">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPreviewArticle(article)}
                                            >
                                                <Icon name="eye" className="h-3.5 w-3.5" />
                                                Lihat
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => openEditEditor(article)}
                                            >
                                                <Icon name="pencil" className="h-3.5 w-3.5" />
                                                Sunting
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => toggleStatus(article)}
                                            >
                                                <Icon
                                                    name={
                                                        article.status === 'Terbit'
                                                            ? 'x-circle'
                                                            : 'check-circle'
                                                    }
                                                    className="h-3.5 w-3.5"
                                                />
                                                {article.status === 'Terbit'
                                                    ? 'Jadikan draf'
                                                    : 'Terbitkan'}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-[#7A3229] hover:bg-[#F2E0DC]"
                                                onClick={() => handleDelete(article)}
                                            >
                                                <Icon name="x-circle" className="h-3.5 w-3.5" />
                                                Hapus
                                            </Button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <Modal
                open={Boolean(previewArticle)}
                onClose={() => setPreviewArticle(null)}
                title={previewArticle?.title ?? 'Pratinjau artikel'}
                subtitle={
                    previewArticle
                        ? `${previewArticle.category} · ${previewArticle.author} · ${previewArticle.date}`
                        : undefined
                }
                size="md"
                footer={
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setPreviewArticle(null)}
                    >
                        Tutup
                    </Button>
                }
            >
                {previewArticle && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <Badge
                                variant={
                                    previewArticle.status === 'Terbit' ? 'success' : 'warning'
                                }
                            >
                                {previewArticle.status}
                            </Badge>
                        </div>
                        {previewArticle.image && (
                            <img
                                src={previewArticle.image}
                                alt="Sampul artikel"
                                className="h-40 w-full rounded-xl object-cover"
                            />
                        )}
                        <p className="text-sm italic text-mocha/80">{previewArticle.summary}</p>
                        <div className="space-y-3 text-sm leading-relaxed text-mocha/90">
                            {(previewArticle.content ?? '')
                                .split(/\n+/)
                                .map((paragraph) => paragraph.trim())
                                .filter(Boolean)
                                .map((paragraph, index) => (
                                    <p key={`${previewArticle.id}-${index}`}>{paragraph}</p>
                                ))}
                        </div>
                    </div>
                )}
            </Modal>

            <Modal
                open={editorOpen}
                onClose={() => setEditorOpen(false)}
                title={editingId ? 'Sunting artikel' : 'Tulis artikel baru'}
                subtitle="Perubahan akan disimpan pada data komunitas."
                size="lg"
                footer={
                    <div className="w-full space-y-3">
                        {errorMessages.length > 0 && (
                            <div
                                ref={errorRef}
                                role="alert"
                                className="rounded-xl border border-[#D8B2AA] bg-[#F2E0DC] px-4 py-3 text-xs text-[#7A3229]"
                            >
                                <p className="font-semibold">Periksa kembali isian berikut:</p>
                                <ul className="mt-1 list-inside list-disc space-y-0.5">
                                    {errorMessages.map((message, index) => (
                                        <li key={`${message}-${index}`}>{message}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        <div className="flex flex-wrap justify-end gap-3">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditorOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                form="admin-article-form"
                                variant="gold"
                                size="sm"
                                disabled={form.processing}
                            >
                                {editingId ? 'Simpan perubahan' : 'Simpan artikel'}
                            </Button>
                        </div>
                    </div>
                }
            >
                <form
                    id="admin-article-form"
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                >
                    <FormField
                        id="admin-article-title"
                        name="title"
                        label="Judul artikel"
                        required
                        placeholder="Misalnya: Merawat Niat di Tengah Sibuk"
                        value={form.data.title}
                        onChange={updateField('title')}
                        error={form.errors.title}
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-article-category"
                            name="category"
                            label="Topik"
                            as="select"
                            options={topicFilters.slice(1)}
                            value={form.data.category}
                            onChange={updateField('category')}
                            error={form.errors.category}
                        />
                        <FormField
                            id="admin-article-status"
                            name="status"
                            label="Status publikasi"
                            as="select"
                            options={STATUS_OPTIONS}
                            value={form.data.status}
                            onChange={updateField('status')}
                            error={form.errors.status}
                        />
                    </div>

                    <FormField
                        id="admin-article-reading-time"
                        name="read_time"
                        label="Waktu baca (menit)"
                        type="number"
                        min="1"
                        required
                        value={form.data.read_time}
                        onChange={updateField('read_time')}
                        error={form.errors.read_time}
                    />

                    <FormField
                        id="admin-article-summary"
                        name="summary"
                        label="Ringkasan"
                        as="textarea"
                        rows={3}
                        required
                        placeholder="Gambaran singkat artikel..."
                        value={form.data.summary}
                        onChange={updateField('summary')}
                        error={form.errors.summary}
                    />

                    <FormField
                        id="admin-article-content"
                        name="content"
                        label="Isi artikel"
                        as="textarea"
                        rows={8}
                        required
                        helper="Pisahkan setiap paragraf dengan baris kosong."
                        placeholder="Tulis pembinaan di sini..."
                        value={form.data.content}
                        onChange={updateField('content')}
                        error={form.errors.content}
                    />

                    <div className="space-y-3">
                        <FormField
                            key={`article-cover-${editingId ?? 'create'}-${editorOpen}`}
                            id="admin-article-cover"
                            name="cover_image"
                            label="Sampul artikel"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            helper="Opsional: JPG, JPEG, PNG, atau WebP, maksimal 5 MB."
                            onChange={handleCoverChange}
                            error={form.errors.cover_image}
                        />
                        {coverPreview && (
                            <div className="space-y-2">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-taupe">
                                    Sampul saat ini
                                </p>
                                <img
                                    src={coverPreview}
                                    alt="Pratinjau sampul artikel"
                                    className="h-32 w-full rounded-xl border border-taupe/20 bg-sand/30 object-cover"
                                />
                            </div>
                        )}
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}
