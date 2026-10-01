<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StorefrontController extends Controller
{
    public function __construct(private SettingsService $settingsService) {}

    public function config(): JsonResponse
    {
        $all = $this->settingsService->all();
        
        // Expose all storefront settings dynamically
        return response()->json([
            'success' => true,
            'data' => [
                'general' => [
                    'store_name' => $all['general']['store_name'] ?? $all['general']['site_name'] ?? 'Mirfashion',
                    'site_name'  => $all['general']['store_name'] ?? $all['general']['site_name'] ?? 'Mirfashion',
                    'support_phone' => $all['general']['support_phone'] ?? '+880 1700-000000',
                    'support_email' => $all['general']['support_email'] ?? 'support@mirfashion.shop',
                    'currency_symbol' => $all['general']['currency_symbol'] ?? '৳',
                    'store_address' => $all['general']['store_address'] ?? 'Dhaka, Bangladesh',
                    'announcement_bar_text' => $all['general']['announcement_bar_text'] ?? 'Free Nationwide Delivery  ·  Premium Men\'s Panjabi  ·  Mirfashion',
                    'site_logo' => isset($all['general']['site_logo']) && $all['general']['site_logo']
                        ? (str_starts_with($all['general']['site_logo'], 'http') 
                            ? $all['general']['site_logo'] 
                            : asset('storage/' . preg_replace('/^\/?storage\//', '', $all['general']['site_logo'])))
                        : null,
                    'default_size_guide' => $all['general']['default_size_guide'] ?? null,
                    'facebook_url' => (!empty($all['general']['facebook_url'])) ? $all['general']['facebook_url'] : 'https://www.facebook.com/mirfashion',
                    'facebook_page_name' => (!empty($all['general']['facebook_page_name'])) ? $all['general']['facebook_page_name'] : 'Mirfashion',
                    'facebook_followers_text' => (!empty($all['general']['facebook_followers_text'])) ? $all['general']['facebook_followers_text'] : '935K followers • 1 following',
                    'whatsapp_number' => (!empty($all['general']['whatsapp_number'])) ? $all['general']['whatsapp_number'] : '+8801700000000',
                    'instagram_url' => $all['general']['instagram_url'] ?? '',
                    'youtube_url' => $all['general']['youtube_url'] ?? '',
                    'tiktok_url' => $all['general']['tiktok_url'] ?? '',
                    'thank_you_title' => $all['general']['thank_you_title'] ?? 'Thank You For Your Order!',
                    'thank_you_subtitle' => $all['general']['thank_you_subtitle'] ?? 'We have received your order and are preparing it for shipment.',
                    'thank_you_notice' => $all['general']['thank_you_notice'] ?? 'Estimated Delivery: 24 to 72 Hours via Steadfast Courier',
                    'thank_you_support_text' => $all['general']['thank_you_support_text'] ?? 'Need urgent assistance? Call our customer service hotline or message us on WhatsApp.',
                    'thank_you_fb_group_label' => $all['general']['thank_you_fb_group_label'] ?? 'Join Our Official Facebook Group',
                    'thank_you_fb_group_url' => (!empty($all['general']['thank_you_fb_group_url'])) ? $all['general']['thank_you_fb_group_url'] : 'https://www.facebook.com/groups/mirfashion',
                    'terms_content' => $all['general']['terms_content'] ?? null,
                    'privacy_content' => $all['general']['privacy_content'] ?? null,
                    'shipping_return_policy' => $all['general']['shipping_return_policy'] ?? null,
                ],
                'promo_banner_1' => [
                    'title' => $all['promo_banner_1']['title'] ?? 'MIR FASHION',
                    'subtitle' => $all['promo_banner_1']['subtitle'] ?? 'WHERE COMFORT MEETS CONFIDENCE.',
                    'body' => $all['promo_banner_1']['body'] ?? 'WE BELIEVE GREAT CLOTHING IS MORE THAN JUST STYLE—IT\'S ABOUT COMFORT, QUALITY, AND CONFIDENCE. THAT\'S WHY WE CAREFULLY CHOOSE QUALITY FABRICS, ELEGANT DESIGNS, AND COMFORTABLE FITS TO GIVE YOU THE BEST.',
                    'tagline' => $all['promo_banner_1']['tagline'] ?? 'YOUR STYLE. YOUR CONFIDENCE. OUR COMMITMENT.',
                    'left_image' => $all['promo_banner_1']['left_image'] ?? '',
                    'right_image' => $all['promo_banner_1']['right_image'] ?? '',
                    'left_button_text' => $all['promo_banner_1']['left_button_text'] ?? 'Explore Collection',
                    'left_button_url' => $all['promo_banner_1']['left_button_url'] ?? '/products?category=panjabi',
                    'right_button_text' => $all['promo_banner_1']['right_button_text'] ?? 'ORDER NOW',
                    'right_button_url' => $all['promo_banner_1']['right_button_url'] ?? '/products?category=panjabi',
                ],
                'promo_banner_2' => [
                    'title' => $all['promo_banner_2']['title'] ?? 'EXCLUSIVE ACCESSORIES',
                    'subtitle' => $all['promo_banner_2']['subtitle'] ?? 'CRAFTED WITH PRECISION',
                    'body' => $all['promo_banner_2']['body'] ?? 'ELEVATE YOUR EVERYDAY ESSENTIALS WITH OUR PREMIUM HANDCRAFTED LEATHER WALLETS AND DEDICATED FASHION ACCESSORIES.',
                    'tagline' => $all['promo_banner_2']['tagline'] ?? 'GENUINE LEATHER. TIMELESS ELEGANCE.',
                    'left_image' => $all['promo_banner_2']['left_image'] ?? '',
                    'right_image' => $all['promo_banner_2']['right_image'] ?? '',
                    'left_button_text' => $all['promo_banner_2']['left_button_text'] ?? 'Shop Wallets',
                    'left_button_url' => $all['promo_banner_2']['left_button_url'] ?? '/products?category=wallet',
                    'right_button_text' => $all['promo_banner_2']['right_button_text'] ?? 'BUY NOW',
                    'right_button_url' => $all['promo_banner_2']['right_button_url'] ?? '/products?category=wallet',
                ],
                'homepage_reviews' => isset($all['general']['homepage_reviews']) && is_string($all['general']['homepage_reviews'])
                    ? json_decode($all['general']['homepage_reviews'], true)
                    : (isset($all['general']['homepage_reviews']) && is_array($all['general']['homepage_reviews'])
                        ? $all['general']['homepage_reviews']
                        : [
                            [
                                'id' => 1,
                                'name' => 'Tanvir Ahmed',
                                'location' => 'Dhaka',
                                'avatar_url' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
                                'rating' => 5,
                                'comment' => 'The Panjabi quality is absolutely world-class! The fabric is so comfortable and fitting is 100% perfect.',
                                'verified' => true
                            ],
                            [
                                'id' => 2,
                                'name' => 'Mahmudul Hasan',
                                'location' => 'Chittagong',
                                'avatar_url' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
                                'rating' => 5,
                                'comment' => 'Received delivery within 24 hours in Chittagong via Steadfast! Packaging and finish quality exceeded expectations.',
                                'verified' => true
                            ],
                            [
                                'id' => 3,
                                'name' => 'Sabbir Hossain',
                                'location' => 'Sylhet',
                                'avatar_url' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
                                'rating' => 5,
                                'comment' => 'Bought 2 Panjabis for Eid and a wallet. The stitch work and luxury look are unmatched. Will order again!',
                                'verified' => true
                            ],
                            [
                                'id' => 4,
                                'name' => 'Ariful Islam',
                                'location' => 'Rajshahi',
                                'avatar_url' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
                                'rating' => 5,
                                'comment' => 'Very polite customer support and hassle-free COD checkout. Product looks even better in hand than photos.',
                                'verified' => true
                            ],
                        ]),
                'marketing' => [
                    'facebook_pixel_id' => $all['marketing']['facebook_pixel_id'] ?? null,
                    'ga4_measurement_id' => $all['marketing']['ga4_measurement_id'] ?? null,
                    'gtm_container_id' => $all['marketing']['gtm_container_id'] ?? null,
                ],
                'seo' => [
                    'default_meta_title_template' => $all['seo']['default_meta_title_template'] ?? 'Mirfashion | Premium Apparel',
                    'default_meta_description' => $all['seo']['default_meta_description'] ?? 'Premium fashion, menswear & apparel.',
                ],
            ]
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = \Illuminate\Support\Facades\Cache::remember('nav_categories', 3600, function () {
            return ProductCategory::with(['parent', 'children'])->get();
        });
        return response()->json(['success' => true, 'data' => $categories]);
    }

    public function products(Request $request): JsonResponse
    {
        $query = Product::with(['category', 'images', 'variants.stocks'])->where('is_ecom_active', true);

        // Check if active products exist, else fetch all to guarantee storefront visibility
        $activeCount = (clone $query)->active()->count();
        if ($activeCount > 0) {
            $query->active();
        }

        $products = $query
            ->when($request->category_id, function($q) use ($request) {
                $q->where('category_id', $request->category_id)
                  ->orWhereHas('category', function($q2) use ($request) {
                      $q2->where('parent_id', $request->category_id);
                  });
            })
            ->when($request->category && !$request->category_id, function($q) use ($request) {
                $catSlug = strtolower(trim($request->category));
                $q->whereHas('category', function($cq) use ($catSlug) {
                    $cq->whereRaw('LOWER(name) = ?', [$catSlug])
                       ->orWhereRaw('LOWER(REPLACE(REPLACE(name, " ", "-"), "&", "-")) LIKE ?', ["%{$catSlug}%"]);
                });
            })
            ->when($request->search, fn($q) => $q->where('name', 'like', "%{$request->search}%"));

        if (\Illuminate\Support\Facades\Schema::hasColumn('products', 'is_featured')) {
            $query->orderByDesc('is_featured');
        }

        $products = $query
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 12);

        // Hide sensitive cost_price from public storefront listing
        $sanitizedItems = array_map(function($product) {
            $product->makeHidden(['cost_price']);
            if ($product->relationLoaded('variants')) {
                foreach ($product->variants as $v) {
                    $v->makeHidden(['cost_price']);
                }
            }
            return $product;
        }, $products->items());

        return response()->json([
            'success' => true,
            'data'    => $sanitizedItems,
            'meta'    => [
                'current_page' => $products->currentPage(),
                'last_page'    => $products->lastPage(),
            ]
        ]);
    }

    public function productDetails($slug): JsonResponse
    {
        $relations = ['category', 'images', 'variants.stocks'];
        if (\Illuminate\Support\Facades\Schema::hasTable('locations')) {
            $relations[] = 'variants.stocks.location';
        }

        $query = Product::with($relations);

        if (\Illuminate\Support\Facades\Schema::hasTable('reviews')) {
            $query->with(['reviews' => function($q) {
                $q->where('status', 'approved')->with('customer:id,name');
            }]);
        }

        // Try exact match by slug OR numeric id
        $product = $query->where(function($q) use ($slug) {
            $q->where('slug', $slug)
              ->orWhere('id', $slug);
        })->first();

        // If not found, try loose name match
        if (!$product) {
            $cleanSlug = str_replace('-', ' ', $slug);
            $product = $query->where('name', 'like', "%{$cleanSlug}%")->first();
        }

        if (!$product) {
            return response()->json([
                'success' => false,
                'message' => 'Product not found',
            ], 404);
        }

        // Hide sensitive cost_price from public storefront PDP
        $product->makeHidden(['cost_price']);
        if ($product->relationLoaded('variants')) {
            foreach ($product->variants as $v) {
                $v->makeHidden(['cost_price']);
            }
        }

        return response()->json([
            'success' => true,
            'data'    => $product
        ]);
    }
}
