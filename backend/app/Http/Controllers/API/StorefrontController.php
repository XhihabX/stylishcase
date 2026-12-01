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
                    'store_name' => $all['general']['store_name'] ?? $all['general']['site_name'] ?? 'Stylish Case BD',
                    'site_name'  => $all['general']['store_name'] ?? $all['general']['site_name'] ?? 'Stylish Case BD',
                    'support_phone' => $all['general']['support_phone'] ?? '',
                    'support_email' => $all['general']['support_email'] ?? '',
                    'currency_symbol' => $all['general']['currency_symbol'] ?? '৳',
                    'store_address' => $all['general']['store_address'] ?? 'Dhaka, Bangladesh',
                    'announcement_bar_text' => $all['general']['announcement_bar_text'] ?? 'Nationwide Cash on Delivery  ·  Doorstep Inspection  ·  Premium Mobile Accessories',
                    'site_logo' => isset($all['general']['site_logo']) && $all['general']['site_logo']
                        ? (str_starts_with($all['general']['site_logo'], 'http') 
                            ? $all['general']['site_logo'] 
                            : asset('storage/' . preg_replace('/^\/?storage\//', '', $all['general']['site_logo'])))
                        : null,
                    'default_size_guide' => $all['general']['default_size_guide'] ?? null,
                    'facebook_url' => trim((string) ($all['general']['facebook_url'] ?? '')),
                    'facebook_page_name' => (!empty($all['general']['facebook_page_name'])) ? $all['general']['facebook_page_name'] : 'Stylish Case BD',
                    'facebook_followers_text' => trim((string) ($all['general']['facebook_followers_text'] ?? '')),
                    'whatsapp_number' => trim((string) ($all['general']['whatsapp_number'] ?? '')),
                    'instagram_url' => trim((string) ($all['general']['instagram_url'] ?? '')),
                    'youtube_url' => trim((string) ($all['general']['youtube_url'] ?? '')),
                    'tiktok_url' => trim((string) ($all['general']['tiktok_url'] ?? '')),
                    'thank_you_title' => $all['general']['thank_you_title'] ?? 'Thank You For Your Order!',
                    'thank_you_subtitle' => $all['general']['thank_you_subtitle'] ?? 'We have received your order and are preparing it for shipment.',
                    'thank_you_notice' => $all['general']['thank_you_notice'] ?? 'Estimated Delivery: 24 to 72 Hours via Steadfast Courier',
                    'thank_you_support_text' => $all['general']['thank_you_support_text'] ?? 'Need urgent assistance? Contact our customer care team.',
                    'thank_you_fb_group_label' => $all['general']['thank_you_fb_group_label'] ?? '',
                    'thank_you_fb_group_url' => trim((string) ($all['general']['thank_you_fb_group_url'] ?? '')),
                    'terms_content' => $all['general']['terms_content'] ?? null,
                    'privacy_content' => $all['general']['privacy_content'] ?? null,
                    'shipping_return_policy' => $all['general']['shipping_return_policy'] ?? null,
                ],
                'promo_banner_1' => [
                    'title' => $all['promo_banner_1']['title'] ?? 'STYLISH CASE BD',
                    'subtitle' => $all['promo_banner_1']['subtitle'] ?? 'YOUR STYLE, OUR CASE.',
                    'body' => $all['promo_banner_1']['body'] ?? 'PREMIUM MOBILE COVERS AND ACCESSORIES DESIGNED FOR ELEVATED PROTECTION AND A LUXURY IN-HAND FEEL.',
                    'tagline' => $all['promo_banner_1']['tagline'] ?? 'YOUR STYLE. OUR CASE. BUILT TO PROTECT.',
                    'left_image' => $all['promo_banner_1']['left_image'] ?? '',
                    'right_image' => $all['promo_banner_1']['right_image'] ?? '',
                    'left_button_text' => $all['promo_banner_1']['left_button_text'] ?? 'Explore Cases',
                    'left_button_url' => $all['promo_banner_1']['left_button_url'] ?? '/products',
                    'right_button_text' => $all['promo_banner_1']['right_button_text'] ?? 'ORDER NOW',
                    'right_button_url' => $all['promo_banner_1']['right_button_url'] ?? '/products',
                ],
                'promo_banner_2' => [
                    'title' => $all['promo_banner_2']['title'] ?? 'MOBILE ACCESSORIES',
                    'subtitle' => $all['promo_banner_2']['subtitle'] ?? 'ENGINEERED FOR EVERYDAY TECH',
                    'body' => $all['promo_banner_2']['body'] ?? 'UPGRADE YOUR DAILY SETUP WITH MAGSAFE CASES, 9H CAMERA LENS PROTECTORS, TEMPERED GLASS, AND FAST CHARGERS.',
                    'tagline' => $all['promo_banner_2']['tagline'] ?? 'PRECISION FIT. CERTIFIED PROTECTION.',
                    'left_image' => $all['promo_banner_2']['left_image'] ?? '',
                    'right_image' => $all['promo_banner_2']['right_image'] ?? '',
                    'left_button_text' => $all['promo_banner_2']['left_button_text'] ?? 'Shop Accessories',
                    'left_button_url' => $all['promo_banner_2']['left_button_url'] ?? '/products',
                    'right_button_text' => $all['promo_banner_2']['right_button_text'] ?? 'BUY NOW',
                    'right_button_url' => $all['promo_banner_2']['right_button_url'] ?? '/products',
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
                                'avatar_url' => '',
                                'rating' => 5,
                                'comment' => 'The phone case quality is top-notch! Fits my iPhone snugly, buttons feel clicky, and the raised camera bezel protects the lenses perfectly.',
                                'verified' => true
                            ],
                            [
                                'id' => 2,
                                'name' => 'Mahmudul Hasan',
                                'location' => 'Chittagong',
                                'avatar_url' => '',
                                'rating' => 5,
                                'comment' => 'Received delivery within 24 hours in Chittagong via Cash on Delivery! Packaging and MagSafe grip exceeded expectations.',
                                'verified' => true
                            ],
                            [
                                'id' => 3,
                                'name' => 'Sabbir Hossain',
                                'location' => 'Sylhet',
                                'avatar_url' => '',
                                'rating' => 5,
                                'comment' => 'Ordered a shockproof case and 9H lens protector together. Exact model fit and genuine finish. Will definitely order again!',
                                'verified' => true
                            ],
                            [
                                'id' => 4,
                                'name' => 'Ariful Islam',
                                'location' => 'Rajshahi',
                                'avatar_url' => '',
                                'rating' => 5,
                                'comment' => 'Very responsive support and hassle-free COD checkout with doorstep inspection. The case looks even better in hand than photos.',
                                'verified' => true
                            ],
                        ]),
                'marketing' => [
                    'facebook_pixel_id' => $all['marketing']['facebook_pixel_id'] ?? null,
                    'ga4_measurement_id' => $all['marketing']['ga4_measurement_id'] ?? null,
                    'gtm_container_id' => $all['marketing']['gtm_container_id'] ?? null,
                ],
                'seo' => [
                    'default_meta_title_template' => $all['seo']['default_meta_title_template'] ?? 'Stylish Case BD | Premium Mobile Accessories',
                    'default_meta_description' => $all['seo']['default_meta_description'] ?? 'Premium phone cases, lens protectors, MagSafe chargers and mobile accessories in Bangladesh.',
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
