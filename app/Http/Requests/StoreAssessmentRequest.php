<?php

namespace App\Http\Requests;

use App\Models\AssessmentQuestion;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class StoreAssessmentRequest extends FormRequest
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
            'answers' => ['required', 'array', 'min:1'],
            'answers.*.question_id' => ['required', 'integer', 'exists:assessment_questions,id'],
            'answers.*.score' => ['required', 'integer', 'min:1', 'max:5'],
            'reflection_note' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'answers.required' => 'Jawaban muhasabah wajib diisi.',
            'answers.*.question_id.required' => 'Pertanyaan tidak valid.',
            'answers.*.question_id.exists' => 'Pertanyaan tidak ditemukan.',
            'answers.*.score.required' => 'Nilai jawaban wajib diisi.',
            'answers.*.score.min' => 'Nilai jawaban minimal 1.',
            'answers.*.score.max' => 'Nilai jawaban maksimal 5.',
            'reflection_note.max' => 'Catatan refleksi maksimal 1000 karakter.',
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $submitted = collect($this->input('answers', []))
                    ->pluck('question_id')
                    ->map(fn (mixed $id): int => (int) $id)
                    ->sort()
                    ->values()
                    ->all();

                $expected = AssessmentQuestion::query()
                    ->pluck('id')
                    ->map(fn (mixed $id): int => (int) $id)
                    ->sort()
                    ->values()
                    ->all();

                if ($submitted !== $expected) {
                    $validator->errors()->add('answers', 'Lengkapi seluruh pertanyaan sebelum menyimpan muhasabah.');
                }
            },
        ];
    }
}
