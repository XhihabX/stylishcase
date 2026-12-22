<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Review;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class StorefrontController extends Controller
{
    public function __construct(private SettingsService $settingsService) {}

    public function config(): JsonResponse
    {
        $payload = \Illuminate\Support\Facades\Cache::remember('storefront_config_payload', 300, function () {
            $all = $this->settingsService->all();

            return [
                'general' => [
                    'store_name' => $all['general']['store_name'] ?? $all['general']['site_name'] ?? 'Stylish Case BD',
                    'site_name'  => $all['general']['store_name'] ?? $all['general']['site_name'] ?? 'Stylish Case BD',
                    'support_phone' => $all['general']['support_phone'] ?? '',
                    'support_email' => $all['general']['support_email'] ?? '',
                    'currency_symbol' => $all['general']['currency_symbol'] ?? '৳',
                    'store_address' => $all['general']['store_address'] ?? 'Dhaka, Bangladesh',
                    'footer_description' => trim((string) ($all['general']['footer_description'] ?? '')) ?: 'Precision-fit phone cases, 9H camera lens protectors, MagSafe gear, and fast chargers delivered nationwide across Bangladesh.',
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
                'homepage_reviews' => $this->resolveHomepageReviews($all),
                'homepage' => $this->resolveHomepageConfig($all),
                'shipping' => [
                    'inside_dhaka_fee'        => max(0.0, (float) ($all['general']['inside_dhaka_fee'] ?? 70)),
                    'outside_dhaka_fee'       => max(0.0, (float) ($all['general']['outside_dhaka_fee'] ?? 130)),
                    'free_shipping_threshold' => max(0.0, (float) ($all['general']['free_shipping_threshold'] ?? 3000)),
                ],
                'marketing' => [
                    'facebook_pixel_id' => $all['marketing']['facebook_pixel_id'] ?? null,
                    'ga4_measurement_id' => $all['marketing']['ga4_measurement_id'] ?? null,
                    'gtm_container_id' => $all['marketing']['gtm_container_id'] ?? null,
                ],
                'seo' => [
                    'default_meta_title_template' => $all['seo']['default_meta_title_template'] ?? 'Stylish Case BD | Premium Mobile Accessories',
                    'default_meta_description' => $all['seo']['default_meta_description'] ?? 'Premium phone cases, lens protectors, MagSafe chargers and mobile accessories in Bangladesh.',
                ],
            ];
        });

        return response()
            ->json(['success' => true, 'data' => $payload])
            ->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    }

    public function categories(): JsonResponse
    {
        $categories = \Illuminate\Support\Facades\Cache::remember('nav_categories', 3600, function () {
            $activeFilter = fn($q) => $q->where('status', 'active')->where('is_ecom_active', true);

            $cats = ProductCategory::with([
                    'parent',
                    'children' => fn($q) => $q
                        ->withCount(['products as active_products_count' => $activeFilter])
                        ->orderBy('name'),
                ])
                ->withCount(['products as active_products_count' => $activeFilter])
                ->orderBy('name')
                ->get();

            // Attach a real sample product photo (`sample_image_url`) per category/subcategory
            // so medallions without a custom uploaded image can display an actual product photo
            $allIds = $cats->pluck('id')
                ->merge($cats->flatMap(fn($c) => $c->children->pluck('id')))
                ->unique()
                ->values();

            $sampleMap = [];
            if ($allIds->isNotEmpty()) {
                $sampleProducts = Product::with(['images' => fn($q) => $q->orderByDesc('is_primary')->orderBy('sort_order')])
                    ->whereIn('category_id', $allIds)
                    ->where('status', 'active')
                    ->where('is_ecom_active', true)
                    ->orderByDesc('is_featured')
                    ->orderByDesc('id')
                    ->get(['id', 'category_id']);

                foreach ($sampleProducts as $sp) {
                    if (!isset($sampleMap[$sp->category_id])) {
                        $img = $sp->images->first();
                        if ($img && $img->url) {
                            $sampleMap[$sp->category_id] = $img->url;
                        }
                    }
                }
            }

            foreach ($cats as $cat) {
                $cat->setAttribute('sample_image_url', $sampleMap[$cat->id] ?? null);
                foreach ($cat->children as $child) {
                    $child->setAttribute('sample_image_url', $sampleMap[$child->id] ?? null);
                }
            }

            return $cats;
        });
        return response()
            ->json(['success' => true, 'data' => $categories])
            ->header('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    }

    public function products(Request $request): JsonResponse
    {
        $perPage = min(100, max(1, (int) $request->input('per_page', 12)));
        $page = max(1, (int) $request->input('page', 1));
        $sort = strtolower(trim((string) $request->input('sort', '')));
        $isDefaultUnfiltered = !$request->filled('category_id')
            && !$request->filled('category')
            && !$request->filled('search')
            && !$request->filled('min_price')
            && !$request->filled('max_price')
            && !$request->boolean('in_stock')
            && $sort === '';

        $buildPayload = function () use ($request, $perPage, $sort) {
            $query = Product::with(['category', 'images', 'variants.stocks'])
                ->where('is_ecom_active', true)
                ->active()
                ->withCount(['reviews as reviews_count' => fn($q) => $q->where('status', 'approved')])
                ->withAvg(['reviews as average_rating' => fn($q) => $q->where('status', 'approved')], 'rating');

            $query
                ->when($request->category_id, function ($q) use ($request) {
                    $catId = $request->category_id;
                    $q->where(function ($sub) use ($catId) {
                        $sub->where('category_id', $catId)
                            ->orWhereHas('category', function ($q2) use ($catId) {
                                $q2->where('parent_id', $catId);
                            });
                    });
                })
                ->when($request->category && !$request->category_id, function ($q) use ($request) {
                    $catSlug = strtolower(trim((string) $request->category));
                    if ($catSlug !== 'new-arrivals' && $catSlug !== 'deals') {
                        $q->whereHas('category', function ($cq) use ($catSlug) {
                            $cq->whereRaw('LOWER(name) = ?', [$catSlug])
                                ->orWhereRaw('LOWER(REPLACE(REPLACE(name, " ", "-"), "&", "-")) LIKE ?', ["%{$catSlug}%"]);
                        });
                    }
                })
                ->when($request->filled('search'), function ($q) use ($request) {
                    $term = trim((string) $request->search);
                    $like = "%{$term}%";
                    $q->where(function ($sub) use ($like) {
                        $sub->where('name', 'like', $like)
                            ->orWhere('description', 'like', $like)
                            ->orWhere('brand', 'like', $like)
                            ->orWhere('sku_prefix', 'like', $like)
                            ->orWhereHas('category', function ($cq) use ($like) {
                                $cq->where('name', 'like', $like);
                            })
                            ->orWhereHas('variants', function ($vq) use ($like) {
                                $vq->where('size', 'like', $like)
                                    ->orWhere('color', 'like', $like)
                                    ->orWhere('attributes', 'like', $like)
                                    ->orWhere('sku', 'like', $like);
                            });
                    });
                })
                ->when($request->filled('min_price') && is_numeric($request->min_price), function ($q) use ($request) {
                    $q->whereRaw('(CASE WHEN discount_price IS NOT NULL AND discount_price > 0 AND discount_price < base_price THEN discount_price ELSE base_price END) >= (? + 0)', [(float) $request->min_price]);
                })
                ->when($request->filled('max_price') && is_numeric($request->max_price), function ($q) use ($request) {
                    $q->whereRaw('(CASE WHEN discount_price IS NOT NULL AND discount_price > 0 AND discount_price < base_price THEN discount_price ELSE base_price END) <= (? + 0)', [(float) $request->max_price]);
                })
                ->when($request->boolean('in_stock'), function ($q) {
                    $q->whereHas('variants.stocks', function ($sq) {
                        $sq->where('quantity', '>', 0);
                    });
                });

            if ($sort === 'price_asc') {
                $query->orderByRaw('COALESCE(NULLIF(discount_price, 0), base_price) ASC');
            } elseif ($sort === 'price_desc') {
                $query->orderByRaw('COALESCE(NULLIF(discount_price, 0), base_price) DESC');
            } elseif ($sort === 'deals') {
                $query->orderByRaw('CASE WHEN discount_price IS NOT NULL AND discount_price > 0 AND discount_price < base_price THEN 0 ELSE 1 END ASC')
                    ->orderByRaw('CASE WHEN base_price > 0 AND discount_price IS NOT NULL AND discount_price > 0 AND discount_price < base_price THEN (base_price - discount_price) / base_price ELSE 0 END DESC')
                    ->orderByDesc('created_at');
            } elseif ($sort === 'newest') {
                $query->orderByDesc('created_at');
            } else {
                $query->orderByDesc('is_featured')->orderByDesc('created_at');
            }

            $products = $query->paginate($perPage);

            $sanitizedItems = array_map(function($product) {
                $product->makeHidden(['cost_price']);
                if ($product->relationLoaded('variants')) {
                    foreach ($product->variants as $v) {
                        $v->makeHidden(['cost_price']);
                    }
                }
                return $product;
            }, $products->items());

            return [
                'success' => true,
                'data'    => $sanitizedItems,
                'meta'    => [
                    'current_page' => $products->currentPage(),
                    'last_page'    => $products->lastPage(),
                    'total'        => $products->total(),
                ],
            ];
        };

        $payload = $isDefaultUnfiltered
            ? \Illuminate\Support\Facades\Cache::remember("storefront_products_def_p{$page}_pp{$perPage}", 60, $buildPayload)
            : $buildPayload();

        return response()
            ->json($payload)
            ->header('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    }

    public function productDetails($slug): JsonResponse
    {
        $relations = ['category', 'images', 'variants.stocks', 'variants.stocks.location'];

        $query = Product::with($relations)
            ->with(['reviews' => function ($q) {
                $q->where('status', 'approved')->with('customer:id,name');
            }])
            ->where('is_ecom_active', true)
            ->active();

        // Try exact match by slug OR numeric id
        $product = (clone $query)->where(function($q) use ($slug) {
            $q->where('slug', $slug);
            if (is_numeric($slug)) {
                $q->orWhere('id', (int) $slug);
            }
        })->first();

        // If not found, try loose name match
        if (!$product) {
            $cleanSlug = str_replace('-', ' ', $slug);
            $product = (clone $query)->where('name', 'like', "%{$cleanSlug}%")->first();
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

        // Dynamic Admin-Managed Combo Offers ("কম্বো অফার" / Bundle Upsells):
        // Configured from Admin -> Coupons & Combo Offers (stored in settings: marketing.combo_offers)
        $comboRaw = app(\App\Services\SettingsService::class)->get('marketing', 'combo_offers', '');
        $comboSettings = is_string($comboRaw) && $comboRaw !== '' ? json_decode($comboRaw, true) : (is_array($comboRaw) ? $comboRaw : []);
        if (!is_array($comboSettings)) {
            $comboSettings = [];
        }

        $comboEnabled = ($comboSettings['enabled'] ?? true) !== false;
        $comboAutoFallback = ($comboSettings['auto_fallback'] ?? true) !== false;
        $comboTitle = trim((string) ($comboSettings['title'] ?? ''));
        $comboSubtitle = trim((string) ($comboSettings['subtitle'] ?? ''));
        $comboConfig = [
            'enabled'  => $comboEnabled,
            'title'    => $comboTitle !== '' ? $comboTitle : null,
            'subtitle' => $comboSubtitle !== '' ? $comboSubtitle : null,
        ];

        $upsells = collect();

        if ($comboEnabled) {
            $upsellBaseQuery = Product::with(['category:id,name', 'images', 'variants.stocks'])
                ->where('is_ecom_active', true)
                ->active()
                ->where('id', '!=', $product->id)
                ->whereHas('variants.stocks', function ($q) {
                    $q->where('quantity', '>', 0);
                });

            // 1. Check for a product-specific combo rule configured by Admin
            $customAddonIds = [];
            $productRules = is_array($comboSettings['product_rules'] ?? null) ? $comboSettings['product_rules'] : [];
            foreach ($productRules as $rule) {
                if ((int) ($rule['product_id'] ?? 0) === (int) $product->id && !empty($rule['addon_ids']) && is_array($rule['addon_ids'])) {
                    $customAddonIds = array_values(array_filter(array_map('intval', $rule['addon_ids'])));
                    break;
                }
            }

            // 2. Otherwise check Admin global default combo product IDs
            if (empty($customAddonIds) && !empty($comboSettings['default_product_ids']) && is_array($comboSettings['default_product_ids'])) {
                $customAddonIds = array_values(array_filter(array_map('intval', $comboSettings['default_product_ids'])));
            }

            if (!empty($customAddonIds)) {
                $found = (clone $upsellBaseQuery)
                    ->whereIn('id', $customAddonIds)
                    ->get()
                    ->keyBy('id');
                foreach ($customAddonIds as $aid) {
                    if ($found->has($aid) && $upsells->count() < 3) {
                        $upsells->push($found->get($aid));
                    }
                }
            }

            // 3. Smart automatic cross-category fallback when no custom items matched (if enabled)
            if ($upsells->isEmpty() && $comboAutoFallback) {
                if ($product->category_id) {
                    $crossCategory = (clone $upsellBaseQuery)
                        ->where(function ($q) use ($product) {
                            $q->whereNull('category_id')
                              ->orWhere('category_id', '!=', $product->category_id);
                        })
                        ->orderByDesc('is_featured')
                        ->latest('id')
                        ->take(2)
                        ->get();
                    $upsells = $upsells->concat($crossCategory);
                }

                if ($upsells->count() < 2) {
                    $excludeIds = $upsells->pluck('id')->push($product->id)->all();
                    $fallback = (clone $upsellBaseQuery)
                        ->whereNotIn('id', $excludeIds)
                        ->orderByDesc('is_featured')
                        ->latest('id')
                        ->take(2 - $upsells->count())
                        ->get();
                    $upsells = $upsells->concat($fallback);
                }
            }
        }

        $sanitizedUpsells = $upsells->map(function ($up) {
            $up->makeHidden(['cost_price']);
            if ($up->relationLoaded('variants')) {
                foreach ($up->variants as $v) {
                    $v->makeHidden(['cost_price']);
                }
            }
            return $up;
        })->values();

        return response()->json([
            'success'        => true,
            'data'           => $product,
            'bundle_upsells' => $sanitizedUpsells,
            'combo_config'   => $comboConfig,
        ]);
    }

    /**
     * POST /api/v1/storefront/track-order
     * Public guest order lookup verified by Order Number + Phone Number.
     */
    public function trackOrder(Request $request): JsonResponse
    {
        $data = $request->validate([
            'order_number' => ['required', 'string', 'max:100'],
            'phone'        => ['required', 'string', 'max:30'],
        ]);

        $orderNum = strtoupper(trim($data['order_number']));
        $orderNum = ltrim($orderNum, '#');
        $cleanPhone = preg_replace('/\D+/', '', $data['phone']);
        if (strlen($cleanPhone) < 8) {
            return response()->json([
                'success' => false,
                'message' => 'Please enter a valid phone number used when placing the order.',
            ], 422);
        }
        $phoneSuffix = substr($cleanPhone, -10);

        $order = \App\Models\Order::with([
            'items:id,order_id,product_variant_id,name_snapshot,sku_snapshot,quantity,unit_price,line_total',
            'items.variant:id,product_id,size,color,attributes,image_url',
            'items.variant.product:id,name',
            'items.variant.product.images:id,product_id,url,is_primary',
            'statusHistory:id,order_id,from_status,to_status,note,created_at',
            'shipment:id,order_id,courier,tracking_number,consignment_id,status,shipped_at,delivered_at',
            'customer:id,name,phone',
        ])->where('order_number', $orderNum)->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'No order found matching that Order Number and phone number.',
            ], 404);
        }

        $candidatePhones = [
            preg_replace('/\D+/', '', (string) ($order->guest_phone ?? '')),
            preg_replace('/\D+/', '', (string) ($order->customer?->phone ?? '')),
            preg_replace('/\D+/', '', (string) ($order->shipping_address['phone'] ?? '')),
        ];

        $matched = false;
        foreach ($candidatePhones as $p) {
            if ($p !== '' && str_ends_with($p, $phoneSuffix)) {
                $matched = true;
                break;
            }
        }

        if (!$matched) {
            return response()->json([
                'success' => false,
                'message' => 'No order found matching that Order Number and phone number.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => [
                'order_number'   => $order->order_number,
                'status'         => $order->status,
                'payment_status' => $order->payment_status,
                'subtotal'       => (float) $order->subtotal,
                'shipping_fee'   => (float) $order->shipping_fee,
                'discount_total' => (float) $order->discount_total,
                'grand_total'    => (float) $order->grand_total,
                'created_at'     => $order->created_at,
                'city'           => $order->shipping_address['city'] ?? null,
                'items'          => $order->items->map(fn($it) => [
                    'name'       => $it->name_snapshot,
                    'variant'    => $it->variant?->display_label ?: 'Standard',
                    'image_url'  => $it->variant?->image_url ?: ($it->variant?->product?->images?->first()?->url ?? null),
                    'quantity'   => (int) $it->quantity,
                    'unit_price' => (float) $it->unit_price,
                    'line_total' => (float) $it->line_total,
                ])->values(),
                'status_history' => $order->statusHistory->sortBy('created_at')->values(),
                'shipment'       => $order->shipment,
            ],
        ]);
    }

    private function resolveHomepageConfig(array $all): array
    {
        $hp = $all['homepage'] ?? [];

        $decodeJson = function ($raw, $fallback) {
            if (is_array($raw)) {
                return $raw;
            }
            if (is_string($raw) && trim($raw) !== '') {
                $decoded = json_decode($raw, true);
                if (is_array($decoded)) {
                    return $decoded;
                }
            }
            return $fallback;
        };

        $toBool = function ($val, bool $default = true): bool {
            if ($val === null || $val === '') {
                return $default;
            }
            if (is_bool($val)) {
                return $val;
            }
            return !in_array(strtolower(trim((string) $val)), ['false', '0', 'no', 'off'], true);
        };

        $defaultHeroSlides = [
            [
                'id'                 => 'slide-1',
                'ribbon_top'         => 'NEW COLLECTION',
                'ribbon_main'        => 'COD READY',
                'title'              => 'Elevate Your Everyday Carry',
                'subtitle'           => 'Discover precision-fit smartphone cases, MagSafe covers & mobile accessories — crafted for style and drop protection.',
                'cta_text'           => 'Shop Now',
                'cta_url'            => '/products',
                'secondary_cta_text' => 'New Arrivals',
                'secondary_cta_url'  => '/products?sort=newest',
                'image'              => '/hero-cases.jpg',
            ],
            [
                'id'                 => 'slide-2',
                'ribbon_top'         => 'BESTSELLERS',
                'ribbon_main'        => 'MAGSAFE',
                'title'              => 'Designed for Every Flagship',
                'subtitle'           => 'Shockproof bumpers, non-yellowing clear acrylics, and 9H camera lens shields with nationwide Cash on Delivery.',
                'cta_text'           => 'Explore Cases',
                'cta_url'            => '/products?sort=newest',
                'secondary_cta_text' => 'Best Deals',
                'secondary_cta_url'  => '/products?sort=deals',
                'image'              => '/hero-cases.jpg',
            ],
        ];

        $defaultPromoCards = [
            [
                'id'          => 'promo-1',
                'kicker'      => 'New Arrivals',
                'title'       => "Fresh Cases\nJust In",
                'button_text' => 'Shop Now',
                'link_url'    => '/products?sort=newest',
                'category_id' => '',
                'theme'       => 'sage',
                'image'       => '/promo-cases.jpg',
            ],
            [
                'id'          => 'promo-2',
                'kicker'      => 'Camera & Glass',
                'title'       => "Protect Every\nAngle",
                'button_text' => 'Shop Now',
                'link_url'    => '/products?search=Protector',
                'category_id' => '',
                'theme'       => 'sand',
                'image'       => '/promo-protectors.jpg',
            ],
            [
                'id'          => 'promo-3',
                'kicker'      => 'Tech Essentials',
                'title'       => "Upgrade Your\nDaily Setup",
                'button_text' => 'Shop Now',
                'link_url'    => '/products?search=Charger',
                'category_id' => '',
                'theme'       => 'mist',
                'image'       => '/promo-chargers.jpg',
            ],
        ];

        $defaultTrustBar = [
            [
                'icon'     => 'truck',
                'title'    => 'Fast Delivery',
                'subtitle' => 'Dhaka ৳70 · Outside ৳130',
                'href'     => '',
            ],
            [
                'icon'     => 'rotate',
                'title'    => '7-Day Exchange',
                'subtitle' => 'Easy model replacement',
                'href'     => '/terms',
            ],
            [
                'icon'     => 'shield',
                'title'    => 'Cash on Delivery',
                'subtitle' => 'Inspect before paying',
                'href'     => '',
            ],
            [
                'icon'     => 'phone',
                'title'    => 'Dedicated Support',
                'subtitle' => 'Sat–Thu · Order & fit help',
                'href'     => '/contact',
            ],
        ];

        $heroSlides = $decodeJson($hp['hero_slides'] ?? null, []);
        if (count($heroSlides) === 0) {
            $heroSlides = $defaultHeroSlides;
        }

        $promoCards = $decodeJson($hp['promo_cards'] ?? null, []);
        if (count($promoCards) === 0) {
            $promoCards = $defaultPromoCards;
        }

        $trustBar = $decodeJson($hp['trust_bar_items'] ?? null, []);
        if (count($trustBar) === 0) {
            $trustBar = $defaultTrustBar;
        }

        $topPicksSort = (string) ($hp['top_picks_sort'] ?? 'featured');

        return [
            'show_hero'                => $toBool($hp['show_hero'] ?? null, true),
            'hero_slides'              => $heroSlides,
            'hero_badges'              => $decodeJson($hp['hero_badges'] ?? null, ['Premium Quality', 'Best Prices', 'Nationwide COD']),
            'show_categories'          => $toBool($hp['show_categories'] ?? null, true),
            'categories_limit'         => max(3, min(12, (int) ($hp['categories_limit'] ?? 7))),
            'show_top_picks'           => $toBool($hp['show_top_picks'] ?? null, true),
            'top_picks_title'          => trim((string) ($hp['top_picks_title'] ?? '')) ?: 'Top Picks For You',
            'top_picks_cta_text'       => trim((string) ($hp['top_picks_cta_text'] ?? '')) ?: 'See All Deals',
            'top_picks_cta_url'        => trim((string) ($hp['top_picks_cta_url'] ?? '')) ?: '/products?sort=deals',
            'top_picks_sort'           => in_array($topPicksSort, ['featured', 'newest', 'deals'], true) ? $topPicksSort : 'featured',
            'top_picks_limit'          => max(2, min(20, (int) ($hp['top_picks_limit'] ?? 10))),
            'show_promo_cards'         => $toBool($hp['show_promo_cards'] ?? null, true),
            'promo_cards'              => $promoCards,
            'show_category_shelves'    => $toBool($hp['show_category_shelves'] ?? null, true),
            'category_shelves_limit'   => max(0, min(8, (int) ($hp['category_shelves_limit'] ?? 3))),
            'category_shelves_per_row' => max(2, min(10, (int) ($hp['category_shelves_per_row'] ?? 5))),
            'show_reviews'             => $toBool($hp['show_reviews'] ?? null, true),
            'reviews_title'            => trim((string) ($hp['reviews_title'] ?? '')) ?: 'Loved By Thousands',
            'reviews_subtitle'         => trim((string) ($hp['reviews_subtitle'] ?? '')) ?: 'Verified feedback from smartphone owners across Bangladesh',
            'show_model_finder'        => $toBool($hp['show_model_finder'] ?? null, true),
            'model_finder_eyebrow'     => trim((string) ($hp['model_finder_eyebrow'] ?? '')) ?: 'Exact Fit Guarantee',
            'model_finder_title'       => trim((string) ($hp['model_finder_title'] ?? '')) ?: 'Find Your Exact Phone Model',
            'model_finder_subtitle'    => trim((string) ($hp['model_finder_subtitle'] ?? '')) ?: 'Search by smartphone model, MagSafe series, lens shield, or charger — delivered nationwide with doorstep inspection.',
            'model_finder_placeholder' => trim((string) ($hp['model_finder_placeholder'] ?? '')) ?: 'Type phone model (e.g. iPhone 16 Pro, S24 Ultra)...',
            'model_finder_button_text' => trim((string) ($hp['model_finder_button_text'] ?? '')) ?: 'Search',
            'model_finder_chips'       => $decodeJson($hp['model_finder_chips'] ?? null, []),
            'show_trust_bar'              => $toBool($hp['show_trust_bar'] ?? null, true),
            'trust_bar_items'             => $trustBar,
            'show_cover_spotlight'        => $toBool($hp['show_cover_spotlight'] ?? null, true),
            'cover_spotlight_title'       => trim((string) ($hp['cover_spotlight_title'] ?? '')) ?: 'Covers in Focus',
            'cover_spotlight_subtitle'    => trim((string) ($hp['cover_spotlight_subtitle'] ?? '')) ?: 'Handpicked magnetic cases & everyday essentials',
            'cover_spotlight_product_ids' => array_values(array_filter(array_map('intval', $decodeJson($hp['cover_spotlight_product_ids'] ?? null, [])), fn($id) => $id > 0)),
            'cover_spotlight_images'      => is_array($decodedImgs = is_string($hp['cover_spotlight_images'] ?? null) ? json_decode($hp['cover_spotlight_images'], true) : ($hp['cover_spotlight_images'] ?? [])) ? $decodedImgs : [],
        ];
    }

    private function resolveHomepageReviews(array $all): array
    {
        if (Schema::hasTable('reviews')) {
            try {
                $approved = Review::where('status', 'approved')
                    ->with(['customer:id,name', 'product:id,name'])
                    ->latest()
                    ->limit(9)
                    ->get();

                if ($approved->isNotEmpty()) {
                    return $approved->map(function ($rev) {
                        return [
                            'id'           => $rev->id,
                            'name'         => $rev->customer?->name ?: 'Verified Customer',
                            'location'     => $rev->product?->name ?: 'Verified Buyer',
                            'avatar_url'   => '',
                            'rating'       => (int) ($rev->rating ?: 5),
                            'comment'      => (string) ($rev->comment ?: ''),
                            'verified'     => true,
                        ];
                    })->values()->all();
                }
            } catch (\Throwable $e) {
                // Fall back gracefully to Admin Settings reviews
            }
        }

        if (isset($all['general']['homepage_reviews'])) {
            $configured = is_string($all['general']['homepage_reviews'])
                ? json_decode($all['general']['homepage_reviews'], true)
                : $all['general']['homepage_reviews'];

            if (is_array($configured) && count($configured) > 0) {
                return $configured;
            }
        }

        return [
            [
                'id'         => 1,
                'name'       => 'Tanvir Ahmed',
                'location'   => 'Dhaka',
                'avatar_url' => '',
                'rating'     => 5,
                'comment'    => 'The phone case quality is top-notch! Fits my iPhone snugly, buttons feel clicky, and the raised camera bezel protects the lenses perfectly.',
                'verified'   => true,
            ],
            [
                'id'         => 2,
                'name'       => 'Mahmudul Hasan',
                'location'   => 'Chittagong',
                'avatar_url' => '',
                'rating'     => 5,
                'comment'    => 'Received delivery within 24 hours in Chittagong via Cash on Delivery! Packaging and MagSafe grip exceeded expectations.',
                'verified'   => true,
            ],
            [
                'id'         => 3,
                'name'       => 'Sabbir Hossain',
                'location'   => 'Sylhet',
                'avatar_url' => '',
                'rating'     => 5,
                'comment'    => 'Ordered a shockproof case and 9H lens protector together. Exact model fit and genuine finish. Will definitely order again!',
                'verified'   => true,
            ],
            [
                'id'         => 4,
                'name'       => 'Ariful Islam',
                'location'   => 'Rajshahi',
                'avatar_url' => '',
                'rating'     => 5,
                'comment'    => 'Very responsive support and hassle-free COD checkout with doorstep inspection. The case looks even better in hand than photos.',
                'verified'   => true,
            ],
        ];
    }
}
