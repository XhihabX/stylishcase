<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ProductCategory;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ProductStock;
use App\Models\ProductImage;
use App\Models\Setting;
use App\Models\Location;
use Illuminate\Support\Str;

class MobileAccessoriesSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Ensure Default Settings for Stylish Case
        $settings = [
            ['group' => 'general', 'key' => 'site_name', 'value' => 'Stylish Case'],
            ['group' => 'general', 'key' => 'store_name', 'value' => 'Stylish Case'],
            ['group' => 'general', 'key' => 'announcement_bar_text', 'value' => 'Free Delivery All Over Bangladesh · Cash on Delivery · 24/7 Support'],
            ['group' => 'general', 'key' => 'support_phone', 'value' => '+880 1700-000000'],
            ['group' => 'general', 'key' => 'support_email', 'value' => 'support@stylishcasebd.com'],
            ['group' => 'general', 'key' => 'shipping_return_policy', 'value' => "• Fast nationwide delivery available across Bangladesh via Steadfast Courier.\n• Inside Dhaka: ৳70 (24–48 hours) | Outside Dhaka: ৳130 (48–72 hours).\n• 7-day doorstep inspection & verification guarantee."],
        ];

        foreach ($settings as $s) {
            Setting::updateOrCreate(
                ['group' => $s['group'], 'key' => $s['key']],
                ['value' => $s['value'], 'is_encrypted' => false]
            );
        }

        // 2. Clear old clothing categories and seed Mobile Accessories categories
        $categoriesData = [
            ['id' => 1, 'name' => 'iPhone Case', 'parent_id' => null],
            ['id' => 2, 'name' => 'Samsung Case', 'parent_id' => null],
            ['id' => 3, 'name' => 'Lens Protector', 'parent_id' => null],
            ['id' => 4, 'name' => 'Glass Protector', 'parent_id' => null],
            ['id' => 5, 'name' => 'Charger', 'parent_id' => null],
            ['id' => 6, 'name' => 'Accessories', 'parent_id' => null],
            ['id' => 7, 'name' => 'MagSafe Cases', 'parent_id' => 1],
            ['id' => 8, 'name' => 'Leather Cases', 'parent_id' => 1],
            ['id' => 9, 'name' => 'Slide Camshield Cases', 'parent_id' => 2],
        ];

        foreach ($categoriesData as $c) {
            ProductCategory::updateOrCreate(
                ['id' => $c['id']],
                ['name' => $c['name'], 'parent_id' => $c['parent_id']]
            );
        }

        // 3. Ensure Default Location
        $location = Location::firstOrCreate(
            ['id' => 1],
            ['name' => 'Main Warehouse', 'type' => 'both', 'is_active' => true, 'is_default' => true]
        );

        // 4. Sample Products directly matching User Reference Screenshots
        $products = [
            [
                'name' => 'Piblue Leather Camshield Phone Case for iPhone',
                'slug' => 'piblue-leather-camshield-phone-case-for-iphone',
                'category_id' => 1,
                'brand' => 'PI-BLUE',
                'sku_prefix' => 'PIB',
                'base_price' => 1850,
                'discount_price' => 1550,
                'cost_price' => 900,
                'description' => "Premium luxury vegan leather phone case with camera slide camshield protection. Built for iPhone flagship devices with shockproof TPU edges and tactile button covers.",
                'image' => 'https://images.unsplash.com/photo-1603539947678-cd3954ed515d?q=80&w=800&auto=format&fit=crop',
                'models' => ['iPhone 17 Pro', 'iPhone 17 Pro Max', 'iPhone 16 Pro', 'iPhone 16 Pro Max'],
                'colors' => ['Orange', 'Black', 'Gray', 'Burgundy', 'Navy Blue'],
            ],
            [
                'name' => 'Non-Yellowing Acrylic Clear Case For OnePlus & iPhone',
                'slug' => 'non-yellowing-acrylic-clear-case',
                'category_id' => 1,
                'brand' => 'NORD CE 6',
                'sku_prefix' => 'NYC',
                'base_price' => 750,
                'discount_price' => 490,
                'cost_price' => 250,
                'description' => "Ultra-clear high clarity anti-yellowing acrylic bumper case. Displays the original color of your phone while offering 6ft drop protection.",
                'image' => 'https://images.unsplash.com/photo-1580910051074-3eb694886505?q=80&w=800&auto=format&fit=crop',
                'models' => ['iPhone 16 Pro', 'iPhone 16', 'OnePlus 12', 'OnePlus Nord CE'],
                'colors' => ['Crystal Clear', 'Smoke Black'],
            ],
            [
                'name' => 'Case Pro Magsafe Magnetic Camera Stand Case',
                'slug' => 'case-pro-magsafe-magnetic-camera-stand-case',
                'category_id' => 1,
                'brand' => 'CASE PRO',
                'sku_prefix' => 'CPM',
                'base_price' => 1290,
                'discount_price' => 850,
                'cost_price' => 450,
                'description' => "Matte finish translucent MagSafe case featuring built-in foldable camera ring kickstand. Strong N52 neodymium magnetic charging support.",
                'image' => 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?q=80&w=800&auto=format&fit=crop',
                'models' => ['iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 15 Pro Max'],
                'colors' => ['Titanium Black', 'Deep Blue', 'Natural Gray'],
            ],
            [
                'name' => 'Premium Carbon Fiber Magnetic Case - For Samsung S24',
                'slug' => 'premium-carbon-fiber-magnetic-case-samsung-s24',
                'category_id' => 2,
                'brand' => 'STYLISH CASE',
                'sku_prefix' => 'CFS',
                'base_price' => 1390,
                'discount_price' => 990,
                'cost_price' => 500,
                'description' => "Aramid carbon fiber patterned rugged armor case with vibrant metallic camera lip and MagSafe compatibility. Anti-fingerprint and non-slip grip.",
                'image' => 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=800&auto=format&fit=crop',
                'models' => ['Samsung S24 Ultra', 'Samsung S24 Plus', 'Samsung S23 Ultra'],
                'colors' => ['Carbon Black', 'Neon Pink', 'Armor Silver'],
            ],
            [
                'name' => '9H Sapphire Camera Lens Protector Ultra',
                'slug' => '9h-sapphire-camera-lens-protector-ultra',
                'category_id' => 3,
                'brand' => 'LENS PRO',
                'sku_prefix' => 'LEN',
                'base_price' => 650,
                'discount_price' => 390,
                'cost_price' => 150,
                'description' => "Individual alloy ring camera lens protectors with 9H sapphire tempered glass. Zero distortion flash photography.",
                'image' => 'https://images.unsplash.com/photo-1563203369-26f2e4a5ccf7?q=80&w=800&auto=format&fit=crop',
                'models' => ['iPhone 16 Pro/Max', 'iPhone 15 Pro/Max', 'Samsung S24 Ultra'],
                'colors' => ['Natural Titanium', 'Black Titanium', 'Desert Titanium'],
            ],
            [
                'name' => '35W Dual USB-C GaN Fast Charger Adapter',
                'slug' => '35w-dual-usb-c-gan-fast-charger-adapter',
                'category_id' => 5,
                'brand' => 'POWER FAST',
                'sku_prefix' => 'GAN',
                'base_price' => 1450,
                'discount_price' => 950,
                'cost_price' => 500,
                'description' => "Compact Gallium Nitride (GaN) fast charger with dual Type-C power delivery ports. Powers iPhone, Samsung, and iPad at maximum speeds.",
                'image' => 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?q=80&w=800&auto=format&fit=crop',
                'models' => ['20W Single Port', '35W Dual Port', '65W Triple Port'],
                'colors' => ['Pure White', 'Matte Black'],
            ],
        ];

        foreach ($products as $idx => $pData) {
            $product = Product::updateOrCreate(
                ['slug' => $pData['slug']],
                [
                    'name' => $pData['name'],
                    'category_id' => $pData['category_id'],
                    'brand' => $pData['brand'],
                    'sku_prefix' => $pData['sku_prefix'],
                    'base_price' => $pData['base_price'],
                    'discount_price' => $pData['discount_price'],
                    'cost_price' => $pData['cost_price'],
                    'description' => $pData['description'],
                    'status' => 'active',
                    'is_pos_active' => true,
                    'is_ecom_active' => true,
                ]
            );

            // Add Product Image
            ProductImage::firstOrCreate(
                ['product_id' => $product->id, 'sort_order' => 0],
                ['url' => $pData['image'], 'is_primary' => true]
            );

            // Generate Variants for each model x color
            $varCount = 1;
            foreach ($pData['models'] as $m) {
                foreach ($pData['colors'] as $c) {
                    $sku = $pData['sku_prefix'] . '-' . strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $m), 0, 4)) . '-' . strtoupper(substr($c, 0, 3)) . '-' . $varCount;
                    $barcode = '880' . str_pad((string)($product->id * 1000 + $varCount), 9, '0', STR_PAD_LEFT);

                    $variant = ProductVariant::updateOrCreate(
                        ['product_id' => $product->id, 'sku' => $sku],
                        [
                            'barcode' => $barcode,
                            'size' => $m,
                            'color' => $c,
                            'price' => $pData['base_price'],
                            'discount_price' => $pData['discount_price'],
                            'cost_price' => $pData['cost_price'],
                            'is_active' => true,
                            'reorder_level' => 5,
                        ]
                    );

                    // Add initial stock
                    ProductStock::updateOrCreate(
                        ['product_variant_id' => $variant->id, 'location_id' => $location->id],
                        ['quantity' => 20, 'average_cost' => $pData['cost_price']]
                    );

                    $varCount++;
                }
            }
        }
    }
}
