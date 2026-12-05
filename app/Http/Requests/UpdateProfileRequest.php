<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    /**
     * @var array<int, string>
     */
    private const DISTRICTS = [
        'Telanaipura',
        'Jambi Timur',
        'Jambi Selatan',
        'Danau Sipin',
        'Paal Merah',
        'Alam Barajo',
        'Muara Bulian',
    ];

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
            'name' => ['required', 'string', 'min:3', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($this->user()?->id),
            ],
            'phone' => ['required', 'regex:/^0?8\d{8,12}$/'],
            'district' => $this->user()?->isParticipant()
                ? ['required', Rule::in(self::DISTRICTS)]
                : ['sometimes', 'required', Rule::in(self::DISTRICTS)],
            'growth_goal' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama lengkap wajib diisi.',
            'name.string' => 'Nama lengkap tidak valid.',
            'name.min' => 'Nama lengkap minimal 3 karakter.',
            'name.max' => 'Nama lengkap maksimal 255 karakter.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Masukkan alamat email yang valid.',
            'email.max' => 'Email maksimal 255 karakter.',
            'email.unique' => 'Email ini sudah digunakan anggota lain.',
            'phone.required' => 'Nomor WhatsApp wajib diisi.',
            'phone.regex' => 'Gunakan nomor WhatsApp yang valid, misalnya 081234567890.',
            'district.required' => 'Domisili kecamatan wajib dipilih.',
            'district.in' => 'Pilih kecamatan domisili yang tersedia.',
            'growth_goal.string' => 'Catatan tujuan bertumbuh tidak valid.',
            'growth_goal.max' => 'Tujuan bertumbuh maksimal 1000 karakter.',
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => is_string($this->input('email')) ? trim($this->input('email')) : null,
            'phone' => preg_replace('/[\s-]/', '', (string) $this->input('phone')),
        ]);
    }
}
