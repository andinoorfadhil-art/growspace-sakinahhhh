<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreGalleryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'category' => ['required', Rule::in(['Kajian', 'Komunitas', 'Parenting', 'Workshop'])],
            'image' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'description' => ['nullable', 'string'],
            'event_date' => ['nullable', 'date'],
            'location' => ['nullable', 'string', 'max:255'],
            'is_published' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul foto wajib diisi.',
            'category.required' => 'Kategori wajib dipilih.',
            'image.required' => 'Foto wajib diunggah.',
            'image.file' => 'Foto harus berupa berkas yang valid.',
            'image.image' => 'Berkas yang diunggah harus berupa gambar.',
            'image.mimes' => 'Format foto harus JPG, JPEG, PNG, atau WebP.',
            'image.max' => 'Ukuran foto maksimal 5 MB.',
            'location.max' => 'Lokasi maksimal 255 karakter.',
        ];
    }
}
