<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEventRequest extends FormRequest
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
            'event_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'location' => ['required', 'string', 'max:255'],
            'speaker' => ['nullable', 'string', 'max:255'],
            'quota' => ['required', 'integer', 'min:1', 'max:10000'],
            'biaya_pendaftaran' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:100000000'],
            'summary' => ['required', 'string', 'min:3'],
            'description' => ['required', 'string', 'min:3'],
            'status' => ['required', Rule::in(['upcoming', 'completed', 'draft'])],
            'cover_image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul kajian wajib diisi.',
            'category.required' => 'Kategori wajib dipilih.',
            'event_date.required' => 'Tanggal kajian wajib diisi.',
            'start_time.required' => 'Jam mulai wajib diisi.',
            'end_time.required' => 'Jam selesai wajib diisi.',
            'end_time.after' => 'Jam selesai harus setelah jam mulai.',
            'location.required' => 'Lokasi kajian wajib diisi.',
            'quota.required' => 'Kuota peserta wajib diisi.',
            'quota.min' => 'Kuota minimal 1 peserta.',
            'summary.required' => 'Ringkasan kajian wajib diisi.',
            'summary.min' => 'Ringkasan kajian minimal 3 karakter.',
            'description.required' => 'Deskripsi kajian wajib diisi.',
            'description.min' => 'Deskripsi kajian minimal 3 karakter.',
            'cover_image.file' => 'Sampul harus berupa berkas yang valid.',
            'cover_image.mimes' => 'Format sampul harus JPG, JPEG, PNG, atau WebP.',
            'cover_image.max' => 'Ukuran sampul maksimal 5 MB.',
        ];
    }
}
