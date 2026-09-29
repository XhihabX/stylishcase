<?php

namespace Tests\Feature;

use App\Models\ProductVariant;
use App\Models\Location;
use App\Services\ProductStockService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StockMovementTest extends TestCase
{
    use RefreshDatabase;

    public function test_adjust_stock_creates_movement_and_updates_balance()
    {
        $variant = ProductVariant::factory()->create();
        $location = Location::factory()->create();
        
        $service = app(ProductStockService::class);
        
        $service->adjustStock($variant->id, $location->id, 50, 'stock_in', 'Initial Stock');
        
        $this->assertDatabaseHas('product_stock_movements', [
            'product_variant_id' => $variant->id,
            'type' => 'stock_in',
            'quantity' => 50,
        ]);
        
        $this->assertDatabaseHas('product_stocks', [
            'product_variant_id' => $variant->id,
            'location_id' => $location->id,
            'quantity' => 50,
        ]);
    }
}
