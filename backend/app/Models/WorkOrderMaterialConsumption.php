<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkOrderMaterialConsumption extends Model
{
    const UPDATED_AT = null;

    protected $table = 'work_order_material_consumption';

    protected $fillable = [
        'work_order_id',
        'material_id',
        'quantity_consumed',
        'created_by',
    ];

    protected function casts(): array
    {
        return ['quantity_consumed' => 'float', 'created_at' => 'datetime'];
    }

    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(WorkOrder::class);
    }

    public function material(): BelongsTo
    {
        return $this->belongsTo(Material::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
