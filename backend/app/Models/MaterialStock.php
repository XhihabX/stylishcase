<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Cached stock balance per (material, location).
 *
 * ⚠ RULE: Never update this model directly from controllers or seeders.
 *   All mutations must go through MaterialStockService::recordMovement()
 *   which writes a movement row and updates this table inside a transaction.
 */
class MaterialStock extends Model
{
    public $timestamps = false;

    protected $table = 'material_stock';

    protected $fillable = ['material_id', 'location_id', 'quantity'];

    protected function casts(): array
    {
        return ['quantity' => 'float'];
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }
}
