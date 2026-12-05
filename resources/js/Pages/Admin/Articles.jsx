import { useEffect, useRef, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import Badge from '../../Components/Atoms/Badge';
import Button from '../../Components/Atoms/Button';
import Icon from '../../Components/Atoms/Icon';
import CoverPlaceholder from '../../Components/Molecules/CoverPlaceholder';
import FormField from '../../Components/Molecules/FormField';
import Modal from '../../Components/Molecules/Modal';
import SearchBar from '../../Components/Molecules/SearchBar';
import { presentArticle, presentRental, storageUrl } from '../../Data/presenters';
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

const RENTAL_STATUS_OPTIONS = [
    { value: 'Menunggu Konfirmasi', label: 'Menunggu Konfirmasi' },
    { value: 'Sedang Disewa', label: 'Sedang Disewa' },
    { value: 'Dikembalikan', label: 'Dikembalikan' },
    { value: 'Dibatalkan', label: 'Dibatalkan' },
];

const PAYMENT_STATUS_OPTIONS = [
    { value: 'Belum Bayar', label: 'Belum Bayar' },
    { value: 'Menunggu Verifikasi', label: 'Menunggu Verifikasi' },
    { value: 'Lunas', label: 'Lunas' },
];

const RENTAL_STATUS_VARIANTS = {
    'Menunggu Konfirmasi': 'warning',
    'Sedang Disewa': 'success',
    Dikembalikan: 'ivory',
    Dibatalkan: 'danger',
};

const PAYMENT_STATUS_VARIANTS = {
    'Belum Bayar': 'sand',
    'Menunggu Verifikasi': 'warning',
    Lunas: 'success',
};

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value ?? 0));
}

const EMPTY_FORM = {
    title: '',
    category: 'Keluarga',
    status: 'draft',
    read_time: '5',
    harga_sewa: '10000',
    durasi_sewa: '7 Hari',
    summary: '',
    content: '',
    cover_image: '',
};

export default function Articles({ articles = [], rentals = [], finance = {} }) {
    const form = useForm({ ...EMPTY_FORM });
    const [query, setQuery] = useState('');
    const [topicFilter, setTopicFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [editorOpen, setEditorOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [existingCover, setExistingCover] = useState(null);
    const [previewArticle, setPreviewArticle] = useState(null);
    const [priceArticle, setPriceArticle] = useState(null);
    const [priceDraft, setPriceDraft] = useState({ harga_sewa: '0', durasi_sewa: '7 Hari' });
    const errorRef = useRef(null);
    const errorMessages = Object.values(form.errors).filter(Boolean);
    const errorKey = errorMessages.join('|');

    useEffect(() => {
        if (editorOpen && errorKey) {
            errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [editorOpen, errorKey]);

    const articleList = articles.map((article) => presentArticle(article));
    const rentalList = rentals.map((rental) => presentRental(rental));
    const financeSummary = {
        total_paid: Number(finance.total_paid ?? 0),
        total_pending: Number(finance.total_pending ?? 0),
        total_transactions: Number(finance.total_transactions ?? 0),
        paid_count: Number(finance.paid_count ?? 0),
        pending_count: Number(finance.pending_count ?? 0),
        active_count: Number(finance.active_count ?? 0),
    };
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
            harga_sewa: String(article.hargaSewa ?? 0),
            durasi_sewa: article.durasiSewa ?? '7 Hari',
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
                harga_sewa: article.hargaSewa ?? 0,
                durasi_sewa: article.durasiSewa ?? '7 Hari',
                summary: article.summary,
                content: article.content,
                status: article.rawStatus === 'published' ? 'draft' : 'published',
            },
            { preserveScroll: true },
        );
    };

    const handleDelete = (article) => {
        if (!window.confirm(`Hapus buku "${article.title}"?`)) {
            return;
        }

        router.delete(`/admin/articles/${article.id}`, { preserveScroll: true });
    };

    const openPriceEditor = (article) => {
        setPriceArticle(article);
        setPriceDraft({
            harga_sewa: String(article.hargaSewa ?? 0),
            durasi_sewa: article.durasiSewa ?? '7 Hari',
        });
    };

    const savePrice = (submitEvent) => {
        submitEvent.preventDefault();

        if (! priceArticle) {
            return;
        }

        router.patch(
            `/admin/articles/${priceArticle.id}/rental`,
            {
                harga_sewa: priceDraft.harga_sewa,
                durasi_sewa: priceDraft.durasi_sewa,
            },
            {
                preserveScroll: true,
                onSuccess: () => setPriceArticle(null),
            },
        );
    };

    const updateRentalStatus = (rental, status) => {
        router.patch(
            `/admin/rentals/${rental.id}/status`,
            { status },
            { preserveScroll: true },
        );
    };

    const updateRentalPayment = (rental, statusPembayaran) => {
        router.patch(
            `/admin/rentals/${rental.id}/payment`,
            { status_pembayaran: statusPembayaran },
            { preserveScroll: true },
        );
    };

    return (
        <AdminLayout
            title="Manajemen Pustaka | GrowSpace"
            activePath="/admin/articles"
            fluid
        >
            <div
                className="min-h-screen w-full bg-cover bg-center bg-fixed bg-no-repeat"
                style={{ backgroundImage: "url('/images/bunga.jpeg')" }}
            >
            <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">
                <div className="space-y-8">
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-3">
                        <Badge variant="gold" className="text-[#FAF7F2]! drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">Pustaka Sakinah</Badge>
                        <h1 className="font-serif text-3xl font-semibold text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] sm:text-4xl">
                            Manajemen Pustaka
                        </h1>
                        <p className="text-sm text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                            Kelola katalog buku, harga sewa, dan data penyewa Pustaka Sakinah Jambi.
                        </p>
                    </div>

                    <Button variant="gold" size="sm" onClick={openCreateEditor}>
                        <Icon name="plus" className="h-3.5 w-3.5" />
                        + Tambah buku
                    </Button>
                </header>

                <section className="grid gap-4 sm:grid-cols-3">
                    {[
                        { label: 'Total buku', value: articleList.length, icon: 'book-open' },
                        { label: 'Sudah terbit', value: publishedCount, icon: 'check-circle' },
                        { label: 'Draf', value: draftCount, icon: 'file-text' },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center justify-between gap-4 rounded-2xl border border-sand/60 bg-[#FAF7F2]! growspace-glass-card p-5 shadow-card"
                        >
                            <div>
                                <p className="text-xs text-taupe">{item.label}</p>
                                <p className="mt-1 font-serif text-3xl text-espresso">
                                    {item.value}
                                </p>
                            </div>
                            <Icon name={item.icon} className="h-6 w-6 text-taupe" />
                        </div>
                    ))}
                </section>

                <section className="space-y-4 rounded-3xl border border-sand/60 bg-[#FAF7F2]! growspace-glass-card p-6 shadow-card sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-taupe">
                                Pustaka Sakinah
                            </p>
                            <h2 className="font-serif text-2xl font-semibold text-espresso">
                                Ringkasan Keuangan Pustaka
                            </h2>
                        </div>
                        <Badge variant="ivory">{financeSummary.active_count} sewa aktif</Badge>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-2xl border border-gold/40 bg-gold/10 p-5">
                            <p className="text-xs text-taupe">Total Pemasukan Lunas</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {formatRupiah(financeSummary.total_paid)}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">
                                {financeSummary.paid_count} transaksi lunas
                            </p>
                        </div>
                        <div className="rounded-2xl border border-sand/70 bg-ivory-light p-5">
                            <p className="text-xs text-taupe">Menunggu Verifikasi / Belum Bayar</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {formatRupiah(financeSummary.total_pending)}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">
                                {financeSummary.pending_count} transaksi menunggu
                            </p>
                        </div>
                        <div className="rounded-2xl border border-sand/70 bg-ivory-light p-5">
                            <p className="text-xs text-taupe">Total Transaksi</p>
                            <p className="mt-1 font-serif text-2xl font-semibold text-espresso">
                                {financeSummary.total_transactions}
                            </p>
                            <p className="mt-1 text-[11px] text-taupe">
                                Seluruh pengajuan sewa buku
                            </p>
                        </div>
                    </div>
                </section>

                <section className="space-y-5 rounded-3xl border border-sand/60 bg-[#FAF7F2]! growspace-glass-card p-6 shadow-card sm:p-8">
                    <SearchBar
                        id="admin-article-search"
                        value={query}
                        onValueChange={setQuery}
                        onReset={resetFilters}
                        placeholder="Cari judul buku, ringkasan, atau penulis..."
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-article-topic-filter"
                            name="topicFilter"
                            label="Filter kategori"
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
                        <h2 className="font-serif text-2xl font-semibold text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                            Daftar buku
                        </h2>
                        <span className="text-xs text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                            {filteredArticles.length} dari {articleList.length} buku
                        </span>
                    </div>

                    {filteredArticles.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-sand/60 bg-[#FAF7F2]! growspace-glass-card p-10 text-center text-sm text-taupe">
                            Tidak ada buku yang cocok dengan pencarian ini.
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {filteredArticles.map((article) => (
                                <article
                                    key={article.id}
                                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-sand/60 bg-[#FAF7F2]! growspace-glass-card shadow-card"
                                >
                                    <div className="h-60 w-full overflow-hidden border-b border-sand/40 bg-sand/30">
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

                                    <div className="flex flex-1 flex-col gap-4 p-5">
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
                                            <h3 className="line-clamp-2 font-serif text-xl font-semibold leading-snug text-espresso">
                                                {article.title}
                                            </h3>
                                            <p className="line-clamp-3 text-sm leading-relaxed text-mocha/85">
                                                {article.summary}
                                            </p>
                                        </div>

                                        <p className="text-[11px] text-taupe">
                                            {article.author} · {article.date} · #{article.slug}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <Badge variant="gold">{article.hargaLabel}</Badge>
                                            <Badge variant="sand">{article.durasiSewa}</Badge>
                                            <Badge variant="success">Tersedia</Badge>
                                        </div>

                                        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-sand/70 pt-4">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="px-2.5! py-1.5! text-xs!"
                                                onClick={() => setPreviewArticle(article)}
                                            >
                                                <Icon name="eye" className="h-3.5 w-3.5" />
                                                Lihat
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="px-2.5! py-1.5! text-xs!"
                                                onClick={() => openEditEditor(article)}
                                            >
                                                <Icon name="pencil" className="h-3.5 w-3.5" />
                                                Sunting
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="px-2.5! py-1.5! text-xs!"
                                                onClick={() => openPriceEditor(article)}
                                            >
                                                <Icon name="star" className="h-3.5 w-3.5" />
                                                Ubah Harga
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="px-2.5! py-1.5! text-xs!"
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
                                                className="px-2.5! py-1.5! text-xs! text-mocha hover:bg-sand"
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

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-serif text-2xl font-semibold text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                            Daftar Penyewa Buku
                        </h2>
                        <span className="text-xs text-[#FAF7F2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                            {rentalList.length} pengajuan sewa
                        </span>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-sand/60 bg-[#FAF7F2]! growspace-glass-card shadow-card">
                        <table className="w-full min-w-[980px] text-left text-sm">
                            <thead className="border-b border-sand/70 bg-sand/30 text-[11px] uppercase tracking-[0.1em] text-taupe">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Penyewa</th>
                                    <th className="px-4 py-3 font-medium">Buku</th>
                                    <th className="px-4 py-3 font-medium">Periode</th>
                                    <th className="px-4 py-3 font-medium">Biaya</th>
                                    <th className="px-4 py-3 font-medium">Status Sewa</th>
                                    <th className="px-4 py-3 font-medium">Pembayaran</th>
                                    <th className="px-4 py-3 font-medium">Bukti</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-sand/70">
                                {rentalList.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-sm text-taupe">
                                            Belum ada pengajuan sewa buku.
                                        </td>
                                    </tr>
                                ) : (
                                    rentalList.map((rental) => (
                                        <tr key={rental.id}>
                                            <td className="px-4 py-3">
                                                <p className="font-medium text-espresso">{rental.memberName || 'Anggota'}</p>
                                                <p className="text-xs text-taupe">{rental.memberPhone || '—'}</p>
                                                <p className="mt-1 text-[11px] text-taupe">Diajukan {rental.createdAt}</p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-medium text-espresso">{rental.articleTitle}</p>
                                                <p className="text-xs text-taupe">{rental.durasiSewa}</p>
                                                {rental.catatan && (
                                                    <p className="mt-1 line-clamp-2 text-[11px] text-taupe">{rental.catatan}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-taupe">
                                                <p>{rental.tanggalSewa}</p>
                                                <p>s.d. {rental.tanggalKembali}</p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-medium text-espresso">{rental.hargaLabel}</p>
                                                <p className="text-[11px] text-taupe">{rental.metodePembayaran}</p>
                                                {rental.tanggalBayar && (
                                                    <p className="text-[11px] text-taupe">Bayar {rental.tanggalBayar}</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="space-y-2">
                                                    <Badge variant={RENTAL_STATUS_VARIANTS[rental.status] ?? 'sand'}>
                                                        {rental.status}
                                                    </Badge>
                                                    <select
                                                        value={rental.status}
                                                        onChange={(changeEvent) => updateRentalStatus(rental, changeEvent.target.value)}
                                                        className="w-full rounded-lg border border-sand bg-ivory-light px-2 py-1.5 text-xs text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
                                                    >
                                                        {RENTAL_STATUS_OPTIONS.map((option) => (
                                                            <option key={option.value} value={option.value}>
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="space-y-2">
                                                    <Badge variant={PAYMENT_STATUS_VARIANTS[rental.statusPembayaran] ?? 'sand'}>
                                                        {rental.statusPembayaran}
                                                    </Badge>
                                                    <select
                                                        value={rental.statusPembayaran}
                                                        onChange={(changeEvent) => updateRentalPayment(rental, changeEvent.target.value)}
                                                        className="w-full rounded-lg border border-sand bg-ivory-light px-2 py-1.5 text-xs text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
                                                    >
                                                        {PAYMENT_STATUS_OPTIONS.map((option) => (
                                                            <option key={option.value} value={option.value}>
                                                                {option.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {rental.buktiPembayaranUrl ? (
                                                    <a
                                                        href={rental.buktiPembayaranUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7637] hover:text-espresso"
                                                    >
                                                        <Icon name="eye" className="h-3.5 w-3.5" />
                                                        Lihat bukti
                                                    </a>
                                                ) : (
                                                    <span className="text-xs text-taupe">Tidak ada</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
                </div>
            </div>
            </div>

            <Modal
                open={Boolean(previewArticle)}
                onClose={() => setPreviewArticle(null)}
                title={previewArticle?.title ?? 'Pratinjau buku'}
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
                            <Badge variant="gold">{previewArticle.hargaLabel}</Badge>
                            <Badge variant="sand">{previewArticle.durasiSewa}</Badge>
                        </div>
                        {previewArticle.image && (
                            <img
                                src={previewArticle.image}
                                alt="Sampul buku"
                                className="h-40 w-full rounded-xl object-cover"
                            />
                        )}
                        <p className="font-serif text-sm italic text-mocha/80">{previewArticle.summary}</p>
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
                open={Boolean(priceArticle)}
                onClose={() => setPriceArticle(null)}
                title="Ubah Harga Sewa"
                subtitle={priceArticle?.title}
                size="sm"
                footer={
                    <div className="flex flex-wrap justify-end gap-3">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setPriceArticle(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="admin-price-form"
                            variant="gold"
                            size="sm"
                        >
                            Simpan harga
                        </Button>
                    </div>
                }
            >
                <form id="admin-price-form" onSubmit={savePrice} className="space-y-5">
                    <FormField
                        id="admin-quick-harga-sewa"
                        name="harga_sewa"
                        label="Harga Sewa (Rp)"
                        type="number"
                        min="0"
                        step="1000"
                        required
                        helper="Isi 0 untuk buku gratis."
                        value={priceDraft.harga_sewa}
                        onChange={(changeEvent) =>
                            setPriceDraft((current) => ({
                                ...current,
                                harga_sewa: changeEvent.target.value,
                            }))
                        }
                    />
                    <FormField
                        id="admin-quick-durasi-sewa"
                        name="durasi_sewa"
                        label="Lama Sewa"
                        required
                        helper="Contoh: 7 Hari, 14 Hari, 30 Hari."
                        value={priceDraft.durasi_sewa}
                        onChange={(changeEvent) =>
                            setPriceDraft((current) => ({
                                ...current,
                                durasi_sewa: changeEvent.target.value,
                            }))
                        }
                    />
                </form>
            </Modal>

            <Modal
                open={editorOpen}
                onClose={() => setEditorOpen(false)}
                title={editingId ? 'Sunting buku' : 'Tambah buku baru'}
                subtitle="Perubahan akan disimpan pada data komunitas."
                size="lg"
                footer={
                    <div className="w-full space-y-3">
                        {errorMessages.length > 0 && (
                            <div
                                ref={errorRef}
                                role="alert"
                                className="rounded-xl border border-sand/60 bg-ivory-light growspace-glass-card px-4 py-3 text-xs text-mocha"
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
                                {editingId ? 'Simpan perubahan' : 'Simpan buku'}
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
                        label="Judul buku"
                        required
                        placeholder="Misalnya: Menanam Sakinah di Rumah"
                        value={form.data.title}
                        onChange={updateField('title')}
                        error={form.errors.title}
                    />

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-article-category"
                            name="category"
                            label="Kategori"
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

                    <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                            id="admin-article-harga-sewa"
                            name="harga_sewa"
                            label="Harga Sewa (Rp)"
                            type="number"
                            min="0"
                            step="1000"
                            required
                            helper="Isi 0 untuk buku gratis."
                            value={form.data.harga_sewa}
                            onChange={updateField('harga_sewa')}
                            error={form.errors.harga_sewa}
                        />
                        <FormField
                            id="admin-article-durasi-sewa"
                            name="durasi_sewa"
                            label="Lama Sewa"
                            required
                            placeholder="Misalnya: 7 Hari"
                            helper="Contoh: 7 Hari, 14 Hari, 30 Hari."
                            value={form.data.durasi_sewa}
                            onChange={updateField('durasi_sewa')}
                            error={form.errors.durasi_sewa}
                        />
                    </div>

                    <FormField
                        id="admin-article-summary"
                        name="summary"
                        label="Ringkasan buku"
                        as="textarea"
                        rows={3}
                        required
                        placeholder="Gambaran singkat buku..."
                        value={form.data.summary}
                        onChange={updateField('summary')}
                        error={form.errors.summary}
                    />

                    <FormField
                        id="admin-article-content"
                        name="content"
                        label="Isi / deskripsi buku"
                        as="textarea"
                        rows={8}
                        required
                        helper="Pisahkan setiap paragraf dengan baris kosong."
                        placeholder="Tulis ringkasan isi buku di sini..."
                        value={form.data.content}
                        onChange={updateField('content')}
                        error={form.errors.content}
                    />

                    <div className="space-y-3">
                        <FormField
                            key={`article-cover-${editingId ?? 'create'}-${editorOpen}`}
                            id="admin-article-cover"
                            name="cover_image"
                            label="Sampul buku"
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
                                    alt="Pratinjau sampul buku"
                                    className="h-32 w-full rounded-xl border border-sand/40 bg-sand/30 object-cover"
                                />
                            </div>
                        )}
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}

