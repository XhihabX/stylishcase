<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MaterialResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'              => $this->id,
            'sku'             => $this->sku,
            'name'            => $this->name,
            'unit_of_measure' => $this->unit_of_measure,
            'reorder_level'   => $this->reorder_level,
            'standard_cost'   => $this->standard_cost,
            'image_path'      => $this->image_path,
            'notes'           => $this->notes,
            'is_active'       => $this->is_active,
            'created_at'      => $this->created_at->toISOString(),

            // Relationships (loaded on demand)
            'category'  => $this->whenLoaded('category', fn() => [
                'id'   => $this->category->id,
                'name' => $this->category->name,
            ]),

            // Stock summary
            'total_stock' => $this->when(
                $this->relationLoaded('stocks'),
                fn() => (float) $this->stocks->sum('quantity')
            ),
            'is_low_stock' => $this->when(
                $this->relationLoaded('stocks'),
                fn() => $this->isLowStock()
            ),
            'stock_by_location' => $this->whenLoaded('stocks', fn() =>
                $this->stocks->map(fn($s) => [
                    'location_id'   => $s->location_id,
                    'location_name' => $s->location?->name,
                    'quantity'      => $s->quantity,
                ])
            ),
        ];
    }
}
