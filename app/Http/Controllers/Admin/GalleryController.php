<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreGalleryRequest;
use App\Http\Requests\UpdateGalleryRequest;
use App\Models\Gallery;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    private const CATEGORIES = ['Kajian', 'Komunitas', 'Parenting', 'Workshop'];

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $category = (string) $request->query('category', '');

        $galleries = Gallery::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $innerQuery) use ($search): void {
                    $innerQuery
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->when(
                in_array($category, self::CATEGORIES, true),
                fn (Builder $query): Builder => $query->where('category', $category),
            )
            ->latest()
            ->get();

        return Inertia::render('Admin/Gallery/Index', [
            'galleries' => $galleries,
            'categories' => self::CATEGORIES,
            'filters' => [
                'search' => $search,
                'category' => $category,
            ],
        ]);
    }

    public function store(StoreGalleryRequest $request): RedirectResponse
    {
        $data = Arr::except($request->validated(), ['image']);
        $data['is_published'] = $request->boolean('is_published', true);

        /** @var UploadedFile $image */
        $image = $request->file('image');
        $data['image_path'] = $this->storeImage($image);

        Gallery::create($data);

        return back()->with('status', 'Foto galeri berhasil ditambahkan.');
    }

    public function update(UpdateGalleryRequest $request, Gallery $gallery): RedirectResponse
    {
        $data = Arr::except($request->validated(), ['image']);
        $data['is_published'] = $request->boolean('is_published', true);

        if ($request->hasFile('image')) {
            $this->deleteImage($gallery->image_path);

            /** @var UploadedFile $image */
            $image = $request->file('image');
            $data['image_path'] = $this->storeImage($image);
        }

        $gallery->update($data);

        return back()->with('status', 'Foto galeri berhasil diperbarui.');
    }

    public function destroy(Gallery $gallery): RedirectResponse
    {
        $this->deleteImage($gallery->image_path);
        $gallery->delete();

        return back()->with('status', 'Foto galeri berhasil dihapus.');
    }

    private function storeImage(UploadedFile $file): string
    {
        return $file->store('gallery', 'public');
    }

    private function deleteImage(?string $path): void
    {
        if (! $path || str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return;
        }

        if (Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
