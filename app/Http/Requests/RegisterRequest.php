<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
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
            'name' => ['required', 'string', 'min:3', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'phone' => ['required', 'regex:/^0?8\d{8,12}$/'],
            'district' => [
                'required',
                Rule::in([
                    'Telanaipura',
                    'Jambi Timur',
                    'Jambi Selatan',
                    'Danau Sipin',
                    'Paal Merah',
                    'Alam Barajo',
                    'Muara Bulian',
                ]),
            ],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'Nama lengkap wajib diisi.',
            'name.min' => 'Nama lengkap minimal 3 karakter.',
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Masukkan alamat email yang valid.',
            'email.unique' => 'Email ini sudah terdaftar. Silakan gunakan email lain.',
            'phone.required' => 'Nomor WhatsApp wajib diisi.',
            'phone.regex' => 'Gunakan nomor WhatsApp yang valid, misalnya 081234567890.',
            'district.required' => 'Domisili kecamatan wajib dipilih.',
            'district.in' => 'Pilih kecamatan domisili yang tersedia.',
            'password.required' => 'Kata sandi wajib diisi.',
            'password.min' => 'Kata sandi minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi belum sesuai.',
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
