<?php

namespace Tests\Feature;

use App\Models\Location;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\ProductStockService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StockMovementTest extends TestCase
{
    use RefreshDatabase;

    public function test_adjust_stock_creates_movement_and_updates_balance(): void
    {
        $location = Location::create(['name' => 'Main Hub', 'type' => 'both']);
        $product = Product::create([
            'name'           => 'MagSafe Silicone Case',
            'slug'           => 'magsafe-silicone-case',
            'base_price'     => 1250,
            'status'         => 'active',
            'is_ecom_active' => true,
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'sku'        => 'CASE-IP16-BLK',
            'size'       => 'iPhone 16 Pro',
            'color'      => 'Black',
            'price'      => 1250,
            'is_active'  => true,
        ]);

        $service = app(ProductStockService::class);
        $service->recordMovement(
            variantId:  $variant->id,
            locationId: $location->id,
            type:       'adjustment_in',
            quantity:   50,
            notes:      'Initial Stock'
        );

        $this->assertDatabaseHas('product_stock_movements', [
            'product_variant_id' => $variant->id,
            'type'               => 'adjustment_in',
            'quantity'           => 50,
        ]);

        $this->assertDatabaseHas('product_stock', [
            'product_variant_id' => $variant->id,
            'location_id'        => $location->id,
            'quantity'           => 50,
        ]);
    }
}
