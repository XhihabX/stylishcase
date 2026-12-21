<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;

class OgPreviewController extends Controller
{
    /**
     * Serve lightweight, bot-friendly OpenGraph + Product Microdata HTML for social scrapers
     * (Facebook, WhatsApp, Messenger, Twitter, Telegram, LinkedIn) sharing dynamic product URLs.
     */
    public function product(string $slug): Response
    {
        $cleanSlug = trim($slug, '/ ');
        $siteUrl = rtrim((string) config('app.frontend_url', config('app.url', 'https://stylishcasebd.com')), '/');
        $canonical = "{$siteUrl}/products/" . rawurlencode($cleanSlug) . "/";

        $html = Cache::remember("og_product_html:{$cleanSlug}", 300, function () use ($cleanSlug, $siteUrl, $canonical) {
            $product = Product::with(['images', 'category'])
                ->where('slug', $cleanSlug)
                ->where('status', 'active')
                ->where('is_ecom_active', true)
                ->first();

            if (!$product) {
                $title = 'Stylish Case BD — Premium Phone Cases & Mobile Accessories';
                $desc  = 'Discover premium smartphone cases, MagSafe covers, camera lens protectors & mobile accessories with Nationwide Cash on Delivery across Bangladesh.';
                $img   = "{$siteUrl}/hero-samsung.jpg";
                return $this->renderHtml($title, $desc, $img, $canonical, null, null);
            }

            $title = $product->name . ' — Stylish Case BD';
            $rawDesc = strip_tags((string) ($product->description ?: 'Order ' . $product->name . ' with Nationwide Cash on Delivery across Bangladesh at Stylish Case BD.'));
            $desc = mb_substr(preg_replace('/\s+/', ' ', trim($rawDesc)), 0, 180);

            $primaryImg = $product->images->firstWhere('is_primary', true) ?? $product->images->first();
            $rawImg = $primaryImg?->url ?? null;
            if ($rawImg) {
                if (str_starts_with($rawImg, 'http://') || str_starts_with($rawImg, 'https://')) {
                    $img = $rawImg;
                } elseif (str_starts_with($rawImg, '/')) {
                    $img = $siteUrl . $rawImg;
                } else {
                    $img = $siteUrl . '/storage/' . ltrim($rawImg, '/');
                }
            } else {
                $img = "{$siteUrl}/hero-samsung.jpg";
            }

            $basePrice = (float) ($product->base_price ?? 0);
            $discPrice = (float) ($product->discount_price ?? 0);
            $effectivePrice = ($discPrice > 0 && $discPrice < $basePrice) ? $discPrice : $basePrice;

            return $this->renderHtml($title, $desc, $img, $canonical, $effectivePrice, (string) $product->id);
        });

        return response($html, 200)
            ->header('Content-Type', 'text/html; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=300');
    }

    private function renderHtml(
        string $title,
        string $description,
        string $imageUrl,
        string $canonicalUrl,
        ?float $price,
        ?string $productId
    ): string {
        $eTitle = e($title);
        $eDesc  = e($description);
        $eImg   = e($imageUrl);
        $eUrl   = e($canonicalUrl);

        $priceTags = '';
        if ($price !== null && $price > 0) {
            $formatted = number_format($price, 2, '.', '');
            $priceTags = "\n    <meta property=\"product:price:amount\" content=\"{$formatted}\" />"
                . "\n    <meta property=\"product:price:currency\" content=\"BDT\" />"
                . "\n    <meta property=\"product:availability\" content=\"in stock\" />";
            if ($productId) {
                $eId = e($productId);
                $priceTags .= "\n    <meta property=\"product:retailer_item_id\" content=\"{$eId}\" />";
            }
        }

        return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8" />
    <title>{$eTitle}</title>
    <meta name="description" content="{$eDesc}" />
    <link rel="canonical" href="{$eUrl}" />
    <meta property="og:type" content="product" />
    <meta property="og:site_name" content="Stylish Case BD" />
    <meta property="og:title" content="{$eTitle}" />
    <meta property="og:description" content="{$eDesc}" />
    <meta property="og:image" content="{$eImg}" />
    <meta property="og:url" content="{$eUrl}" />{$priceTags}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{$eTitle}" />
    <meta name="twitter:description" content="{$eDesc}" />
    <meta name="twitter:image" content="{$eImg}" />
</head>
<body>
    <h1>{$eTitle}</h1>
    <p>{$eDesc}</p>
    <img src="{$eImg}" alt="{$eTitle}" />
</body>
</html>
HTML;
    }
}
