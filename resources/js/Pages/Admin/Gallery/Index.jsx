import { useEffect, useMemo, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import Button from '../../../Components/Atoms/Button';
import Icon from '../../../Components/Atoms/Icon';
import Label from '../../../Components/Atoms/Label';
import FormField from '../../../Components/Molecules/FormField';
import Modal from '../../../Components/Molecules/Modal';
import GalleryHeroShowcase from '../../../Components/Organisms/GalleryHeroShowcase';
import { presentGallery, rawDate } from '../../../Data/presenters';
import AdminLayout from '../../../Layouts/AdminLayout';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const FALLBACK_CATEGORIES = ['Kajian', 'Komunitas', 'Parenting', 'Workshop'];

const BANNER_BUTTON_CLASSES =
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] transition-all duration-200 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C87C]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#181C18]';

const EMPTY_FORM = {
    title: '',
    category: 'Kajian',
    event_date: '',
    location: '',
    description: '',
    is_published: true,
    image: '',
};

function imageFileError(file) {
    if (!file) {
        return '';
    }

    if (!IMAGE_MIME_TYPES.includes(file.type)) {
        return 'Format foto harus JPG, PNG, atau WebP.';
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
        return 'Ukuran foto maksimal 5 MB.';
    }

    return '';
}

function buildPayload(data, withMethod = false) {
    const payload = new FormData();

    payload.append('title', data.title ?? '');
    payload.append('category', data.category ?? 'Kajian');
    payload.append('description', data.description ?? '');
    payload.append('event_date', data.event_date ?? '');
    payload.append('location', data.location ?? '');
    payload.append('is_published', data.is_published ? '1' : '0');

    if (data.image instanceof File) {
        payload.append('image', data.image);
    }

    if (withMethod) {
        payload.append('_method', 'put');
    }

    return payload;
}

export default function GalleryIndex({ galleries = [], categories = [] }) {
    const form = useForm({ ...EMPTY_FORM });
    const [editorOpen, setEditorOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [existingImage, setExistingImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const categoryOptions = categories.length > 0 ? categories : FALLBACK_CATEGORIES;

    useEffect(() => {
        if (form.data.image instanceof File) {
            const objectUrl = URL.createObjectURL(form.data.image);
            setPreview(objectUrl);

            return () => URL.revokeObjectURL(objectUrl);
        }

        setPreview(existingImage);
    }, [existingImage, form.data.image]);

    const presentedGalleries = useMemo(
        () =>
            galleries.map((item) =>
                presentGallery({
                    ...item,
                    badge: item.is_published ? 'Tayang' : 'Disembunyikan',
                }),
            ),
        [galleries],
    );

    const openCreateEditor = () => {
        setEditingId(null);
        setExistingImage(null);
        form.setData({ ...EMPTY_FORM });
        form.clearErrors();
        setEditorOpen(true);
    };

    const openEditEditor = (item) => {
        setEditingId(item.id);
        setExistingImage(item.image_url ?? null);
        form.setData({
            title: item.title ?? '',
            category: item.category ?? 'Kajian',
            event_date: rawDate(item.event_date),
            location: item.location ?? '',
            description: item.description ?? '',
            is_published: Boolean(item.is_published),
            image: '',
        });
        form.clearErrors();
        setEditorOpen(true);
    };

    const closeEditor = () => {
        setEditorOpen(false);
        setEditingId(null);
        setExistingImage(null);
        form.reset();
        form.clearErrors();
    };

    const updateField = (field) => (changeEvent) => {
        form.setData(field, changeEvent.target.value);
    };

    const handleImageChange = (changeEvent) => {
        const file = changeEvent.target.files?.[0] ?? null;
        form.setData('image', file);

        const error = imageFileError(file);
        if (error) {
            form.setError('image', error);
        } else {
            form.clearErrors('image');
        }
    };

    const handleSubmit = (submitEvent) => {
        submitEvent.preventDefault();

        if (submitting) {
            return;
        }

        const error = imageFileError(form.data.image);
        if (error) {
            form.setError('image', error);
            return;
        }

        form.clearErrors();
        setSubmitting(true);

        router.post(
            editingId ? `/admin/galeri/${editingId}` : '/admin/galeri',
            buildPayload(form.data, Boolean(editingId)),
            {
                forceFormData: true,
                preserveScroll: true,
                onError: (errors) => form.setError(errors),
                onFinish: () => setSubmitting(false),
                onSuccess: closeEditor,
            },
        );
    };

    const handleDelete = () => {
        if (!deleteTarget) {
            return;
        }

        router.delete(`/admin/galeri/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => setDeleteTarget(null),
        });
    };

    return (
        <AdminLayout
            title="Manajemen Galeri | GrowSpace"
            activePath="/admin/galeri"
            fluid
            className="bg-transparent"
        >
            <GalleryHeroShowcase
                items={presentedGalleries}
                eyebrow="Manajemen Galeri"
                onPrimaryAction={(item) => openEditEditor(item.raw ?? item)}
                primaryActionLabel="Edit foto"
                primaryIcon="pencil"
                renderActions={(item) => (
                    <>
                        <button
                            type="button"
                            onClick={openCreateEditor}
                            className={`${BANNER_BUTTON_CLASSES} border border-[#F6E3B4]/75 bg-[#F6E3B4]/15 px-3.5 py-2.5 text-[9px] text-[#FFFDF8] backdrop-blur-md hover:border-[#FFFDF8] hover:bg-[#F6E3B4]/25`}
                        >
                            <Icon name="plus" className="h-3.5 w-3.5" />
                            Tambah Foto
                        </button>
                        <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#A65A3E]/50 bg-[#A65A3E]/10 px-3.5 py-2.5 font-sans text-[9px] font-semibold uppercase tracking-[0.14em] text-[#F0C4B2] backdrop-blur-md transition-all duration-200 hover:border-[#D08A6C] hover:bg-[#A65A3E]/15 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D08A6C]/80"
                        >
                            <Icon name="trash" className="h-3.5 w-3.5" />
                            Hapus
                        </button>
                    </>
                )}
                emptyState={
                    <div className="max-w-md rounded-3xl border border-white/20 bg-black/25 px-8 py-12 text-center backdrop-blur-md">
                        <Icon name="eye" className="mx-auto h-8 w-8 text-[#F1D9A4]" />
                        <p className="mt-4 font-condensed text-3xl font-semibold uppercase text-[#FFFDF8]">
                            Belum ada foto galeri
                        </p>
                        <p className="mt-2 font-sans text-sm leading-6 text-[#F1E8D9]">
                            Mulai isi dokumentasi komunitas dengan mengunggah foto
                            pertama.
                        </p>
                        <button
                            type="button"
                            onClick={openCreateEditor}
                            className={`${BANNER_BUTTON_CLASSES} mt-6 border border-[#F6E3B4]/75 bg-[#F6E3B4]/15 px-4 py-2.5 text-[9px] text-[#FFFDF8] hover:border-[#FFFDF8] hover:bg-[#F6E3B4]/25`}
                        >
                            <Icon name="plus" className="h-3.5 w-3.5" />
                            Tambah Foto
                        </button>
                    </div>
                }
            />
            <Modal
                open={editorOpen}
                onClose={closeEditor}
                title={editingId ? 'Edit Foto' : 'Tambah Foto'}
                subtitle="Lengkapi keterangan momen agar pengunjung galeri mudah memahami dokumentasinya."
                size="lg"
                footer={
                    <>
                        <Button variant="ghost" size="sm" onClick={closeEditor}>
                            Batal
                        </Button>
                        <Button
                            variant="primary"
                            size="sm"
                            type="submit"
                            form="gallery-form"
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Menyimpan...'
                                : editingId
                                    ? 'Simpan Perubahan'
                                    : 'Simpan Foto'}
                        </Button>
                    </>
                }
            >
                <form id="gallery-form" onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] sm:items-start">
                        <div className="space-y-2">
                            <Label htmlFor="gallery-image">Foto</Label>
                            <div className="overflow-hidden rounded-2xl border border-sand/70 bg-ivory-light">
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Pratinjau foto galeri"
                                        className="h-44 w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-44 flex-col items-center justify-center gap-2 text-taupe">
                                        <Icon name="eye" className="h-8 w-8" />
                                        <span className="text-xs">Belum ada foto dipilih</span>
                                    </div>
                                )}
                            </div>
                            <input
                                id="gallery-image"
                                name="image"
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={handleImageChange}
                                className="block w-full cursor-pointer text-xs text-mocha file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-espresso file:px-4 file:py-2 file:text-xs file:font-medium file:text-ivory hover:file:bg-mocha"
                            />
                            {!editingId && (
                                <p className="text-[11px] text-taupe">Wajib diunggah saat menambah foto.</p>
                            )}
                            {editingId && (
                                <p className="text-[11px] text-taupe">
                                    Kosongkan jika tidak ingin mengganti foto.
                                </p>
                            )}
                            {form.errors.image && (
                                <p role="alert" className="text-xs text-mocha">
                                    {form.errors.image}
                                </p>
                            )}
                        </div>

                        <div className="space-y-4">
                            <FormField
                                id="gallery-title"
                                name="title"
                                label="Judul Foto"
                                required
                                value={form.data.title}
                                onChange={updateField('title')}
                                error={form.errors.title}
                                placeholder="Contoh: Kopdar Sakinah Jambi"
                            />
                            <FormField
                                id="gallery-category"
                                name="category"
                                label="Kategori"
                                as="select"
                                required
                                options={categoryOptions.map((category) => ({
                                    value: category,
                                    label: category,
                                }))}
                                value={form.data.category}
                                onChange={updateField('category')}
                                error={form.errors.category}
                            />
                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField
                                    id="gallery-event-date"
                                    name="event_date"
                                    label="Tanggal Kegiatan"
                                    type="date"
                                    value={form.data.event_date}
                                    onChange={updateField('event_date')}
                                    error={form.errors.event_date}
                                />
                                <FormField
                                    id="gallery-location"
                                    name="location"
                                    label="Lokasi"
                                    value={form.data.location}
                                    onChange={updateField('location')}
                                    error={form.errors.location}
                                    placeholder="Jambi"
                                />
                            </div>
                        </div>
                    </div>

                    <FormField
                        id="gallery-description"
                        name="description"
                        label="Deskripsi Singkat"
                        as="textarea"
                        rows={3}
                        value={form.data.description}
                        onChange={updateField('description')}
                        error={form.errors.description}
                        placeholder="Ceritakan secara singkat momen yang terekam..."
                    />

                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-sand/70 bg-ivory-light px-4 py-3">
                        <input
                            type="checkbox"
                            checked={Boolean(form.data.is_published)}
                            onChange={(changeEvent) =>
                                form.setData('is_published', changeEvent.target.checked)
                            }
                            className="h-4 w-4 rounded border-sand accent-[#38271F]"
                        />
                        <span>
                            <span className="block text-sm font-medium text-espresso">
                                Tampilkan di Halaman Publik
                            </span>
                            <span className="block text-xs text-taupe">
                                Foto akan langsung muncul di /galeri saat dicentang.
                            </span>
                        </span>
                    </label>
                </form>
            </Modal>

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Hapus Foto"
                subtitle={deleteTarget?.title ?? ''}
                size="sm"
                footer={
                    <>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>
                            Batal
                        </Button>
                        <Button variant="primary" size="sm" onClick={handleDelete}>
                            Ya, Hapus
                        </Button>
                    </>
                }
            >
                <p className="text-sm leading-relaxed text-mocha">
                    Foto dan keterangannya akan dihapus permanen dari galeri publik. Tindakan ini
                    tidak dapat dibatalkan.
                </p>
            </Modal>
        </AdminLayout>
    );
}
