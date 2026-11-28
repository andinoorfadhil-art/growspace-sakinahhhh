<?php

namespace App\Models;

use Database\Factories\AssessmentDimensionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['key', 'name', 'description', 'icon', 'sort_order'])]
class AssessmentDimension extends Model
{
    /** @use HasFactory<AssessmentDimensionFactory> */
    use HasFactory;

    public function questions(): HasMany
    {
        return $this->hasMany(AssessmentQuestion::class, 'dimension_id');
    }

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }
}
