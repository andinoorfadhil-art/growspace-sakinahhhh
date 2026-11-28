<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateArticleRequest extends FormRequest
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
            'category' => ['required', 'string', 'max:80'],
            'read_time' => ['required', 'integer', 'min:1', 'max:60'],
            'summary' => ['required', 'string', 'min:3'],
            'content' => ['required', 'string', 'min:3'],
            'status' => ['required', Rule::in(['published', 'draft'])],
            'cover_image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul artikel wajib diisi.',
            'category.required' => 'Kategori wajib dipilih.',
            'read_time.required' => 'Estimasi waktu baca wajib diisi.',
            'summary.required' => 'Ringkasan artikel wajib diisi.',
            'summary.min' => 'Ringkasan artikel minimal 3 karakter.',
            'content.required' => 'Isi artikel wajib diisi.',
            'content.min' => 'Isi artikel minimal 3 karakter.',
            'cover_image.file' => 'Sampul harus berupa berkas yang valid.',
            'cover_image.mimes' => 'Format sampul harus JPG, JPEG, PNG, atau WebP.',
            'cover_image.max' => 'Ukuran sampul maksimal 5 MB.',
        ];
    }
}
