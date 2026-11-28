<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSettingsRequest extends FormRequest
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
            'community_name' => ['required', 'string', 'max:255'],
            'contact_email' => ['required', 'email', 'max:255'],
            'contact_whatsapp' => ['required', 'regex:/^0?8\d{8,12}$/'],
            'activity_radius' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:1000'],
            'reminder' => ['required', Rule::in(['0', '1', 'true', 'false'])],
            'weekly_digest' => ['required', Rule::in(['0', '1', 'true', 'false'])],
            'auto_publish' => ['required', Rule::in(['0', '1', 'true', 'false'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'community_name.required' => 'Nama komunitas wajib diisi.',
            'contact_email.required' => 'Email kontak wajib diisi.',
            'contact_email.email' => 'Masukkan alamat email yang valid.',
            'contact_whatsapp.required' => 'Nomor WhatsApp kontak wajib diisi.',
            'contact_whatsapp.regex' => 'Gunakan nomor WhatsApp yang valid.',
            'activity_radius.required' => 'Wilayah kegiatan wajib diisi.',
            'address.required' => 'Alamat sekretariat wajib diisi.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $normalizeBoolean = fn (mixed $value): string => filter_var($value, FILTER_VALIDATE_BOOLEAN) ? '1' : '0';

        $this->merge([
            'contact_whatsapp' => preg_replace('/[\s-]/', '', (string) $this->input('contact_whatsapp')),
            'reminder' => $normalizeBoolean($this->input('reminder')),
            'weekly_digest' => $normalizeBoolean($this->input('weekly_digest')),
            'auto_publish' => $normalizeBoolean($this->input('auto_publish')),
        ]);
    }
}
