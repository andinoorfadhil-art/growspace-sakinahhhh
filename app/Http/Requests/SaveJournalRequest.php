<?php

namespace App\Http\Requests;

use App\Models\Journal;
use Illuminate\Foundation\Http\FormRequest;

class SaveJournalRequest extends FormRequest
{
    public function authorize(): bool
    {
        $journal = $this->route('journal');

        if (! $journal instanceof Journal) {
            return true;
        }

        return $journal->user_id === $this->user()?->id;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'mood' => ['nullable', 'string', 'max:50'],
            'topic' => ['nullable', 'string', 'max:100'],
            'content' => ['required', 'string'],
            'entry_date' => ['required', 'date'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul jurnal wajib diisi.',
            'content.required' => 'Isi jurnal wajib diisi.',
            'entry_date.required' => 'Tanggal jurnal wajib diisi.',
            'entry_date.date' => 'Tanggal jurnal tidak valid.',
        ];
    }
}
