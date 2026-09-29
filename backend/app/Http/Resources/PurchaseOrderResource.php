<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PurchaseOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'po_number'   => $this->po_number,
            'status'      => $this->status,
            'subtotal'    => $this->subtotal,
            'total'       => $this->total,
            'notes'       => $this->notes,
            'ordered_at'  => $this->ordered_at?->toISOString(),
            'expected_at' => $this->expected_at?->toDateString(),
            'created_at'  => $this->created_at->toISOString(),

            // State machine flags (for UI button visibility)
            'can_approve'  => $this->canBeApproved(),
            'can_receive'  => $this->canReceive(),
            'can_cancel'   => $this->canBeCancelled(),
            'is_editable'  => $this->isEditable(),

            'supplier' => $this->whenLoaded('supplier', fn() => [
                'id'   => $this->supplier->id,
                'name' => $this->supplier->name,
            ]),
            'location' => $this->whenLoaded('location', fn() => [
                'id'   => $this->location->id,
                'name' => $this->location->name,
            ]),
            'creator'  => $this->whenLoaded('creator', fn() => [
                'id'   => $this->creator->id,
                'name' => $this->creator->name,
            ]),
            'approver' => $this->whenLoaded('approver', fn() => $this->approver ? [
                'id'   => $this->approver->id,
                'name' => $this->approver->name,
            ] : null),

            'items' => $this->whenLoaded('items', fn() =>
                $this->items->map(fn($item) => [
                    'id'                 => $item->id,
                    'material_id'        => $item->material_id,
                    'material_name'      => $item->material?->name,
                    'material_sku'       => $item->material?->sku,
                    'unit_of_measure'    => $item->material?->unit_of_measure,
                    'quantity_ordered'   => $item->quantity_ordered,
                    'quantity_received'  => $item->quantity_received,
                    'remaining_quantity' => $item->remaining_quantity,
                    'unit_cost'          => $item->unit_cost,
                    'line_total'         => $item->line_total,
                    'is_fully_received'  => $item->isFullyReceived(),
                ])
            ),
        ];
    }
}
