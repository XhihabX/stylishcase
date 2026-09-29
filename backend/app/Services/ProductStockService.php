<?php

namespace App\Services;

use App\Models\ProductStock;
use App\Models\ProductStockMovement;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class ProductStockService
{
    /**
     * Records a stock movement and updates the cached balance atomically.
     * Prevents negative stock on OUT movements.
     */
    public function recordMovement(
        int     $variantId,
        int     $locationId,
        string  $type,
        float   $quantity,
        ?string $referenceType = null,
        ?int    $referenceId = null,
        ?string $notes = null,
        ?int    $createdBy = null
    ): ProductStockMovement {
        if ($quantity <= 0) {
            throw new InvalidArgumentException("Movement quantity must be positive.");
        }

        $isOut = in_array($type, ['sale_out', 'adjustment_out', 'transfer_out', 'damage_out']);

        return DB::transaction(function () use (
            $variantId, $locationId, $type, $quantity, $isOut,
            $referenceType, $referenceId, $notes, $createdBy
        ) {
            $stock = ProductStock::firstOrCreate(
                ['product_variant_id' => $variantId, 'location_id' => $locationId],
                ['quantity' => 0]
            );

            // Lock row for update
            $stock = ProductStock::where('id', $stock->id)->lockForUpdate()->first();

            if ($isOut && $stock->quantity < $quantity) {
                throw new InvalidArgumentException(
                    "Insufficient stock for Variant #{$variantId}. Available: {$stock->quantity}, Requested: {$quantity}"
                );
            }

            $movement = ProductStockMovement::create([
                'product_variant_id' => $variantId,
                'location_id'        => $locationId,
                'type'               => $type,
                'quantity'           => $quantity,
                'reference_type'     => $referenceType,
                'reference_id'       => $referenceId,
                'notes'              => $notes,
                'created_by'         => $createdBy,
            ]);

            $stock->quantity += $isOut ? -$quantity : $quantity;
            $stock->save();

            return $movement;
        });
    }

    /**
     * Helper for manual adjustments
     */
    public function adjustStock(
        int     $variantId,
        int     $locationId,
        float   $newQuantity,
        string  $reason,
        int     $userId
    ): void {
        DB::transaction(function () use ($variantId, $locationId, $newQuantity, $reason, $userId) {
            $stock = ProductStock::where('product_variant_id', $variantId)
                ->where('location_id', $locationId)
                ->lockForUpdate()
                ->first();

            $currentQty = $stock ? $stock->quantity : 0;
            $difference = $newQuantity - $currentQty;

            if ($difference == 0) {
                return;
            }

            $this->recordMovement(
                variantId:  $variantId,
                locationId: $locationId,
                type:       $difference > 0 ? 'adjustment_in' : 'adjustment_out',
                quantity:   abs($difference),
                notes:      $reason,
                createdBy:  $userId
            );
        });
    }

    /**
     * Transfer stock between locations
     */
    public function transfer(
        int    $variantId,
        int    $fromLocationId,
        int    $toLocationId,
        float  $quantity,
        string $notes,
        int    $userId
    ): void {
        if ($fromLocationId === $toLocationId) {
            throw new InvalidArgumentException("Cannot transfer to the same location.");
        }

        DB::transaction(function () use ($variantId, $fromLocationId, $toLocationId, $quantity, $notes, $userId) {
            // OUT from source
            $this->recordMovement(
                variantId:  $variantId,
                locationId: $fromLocationId,
                type:       'transfer_out',
                quantity:   $quantity,
                notes:      "Transfer to Location ID: {$toLocationId}. Notes: {$notes}",
                createdBy:  $userId
            );

            // IN to destination
            $this->recordMovement(
                variantId:  $variantId,
                locationId: $toLocationId,
                type:       'transfer_in',
                quantity:   $quantity,
                notes:      "Transfer from Location ID: {$fromLocationId}. Notes: {$notes}",
                createdBy:  $userId
            );
        });
    }

    /**
     * Get all product variants with stock at or below their reorder level.
     */
    public function getLowStockProducts(int $limit = 20): \Illuminate\Support\Collection
    {
        return \App\Models\ProductVariant::active()
            ->with(['stocks', 'product'])
            ->get()
            ->filter(fn(\App\Models\ProductVariant $v) => $v->isLowStock())
            ->take($limit)
            ->values();
    }
}
