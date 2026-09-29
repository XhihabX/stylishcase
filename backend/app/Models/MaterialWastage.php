<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MaterialWastage extends Model
{
    protected $table = 'material_wastage';

    protected $fillable = [
        'material_id',
        'location_id',
        'quantity',
        'reason',
        'recorded_by',
        'occurred_at',
    ];

    protected function casts(): array
    {
        return [
            'quantity'    => 'float',
            'occurred_at' => 'datetime',
        ];
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
