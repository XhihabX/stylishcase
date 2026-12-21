<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class PageController extends Controller
{
    private function ensureTableExists(): void
    {
        if (!Schema::hasTable('pages')) {
            Schema::create('pages', function ($table) {
                $table->id();
                $table->string('title');
                $table->string('slug')->unique();
                $table->longText('content')->nullable();
                $table->string('meta_title')->nullable();
                $table->text('meta_description')->nullable();
                $table->boolean('is_published')->default(true);
                $table->boolean('show_in_footer')->default(true);
                $table->string('footer_section')->default('Company'); // Company, Help, Legal
                $table->integer('sort_order')->default(0);
                $table->timestamps();
            });

            // Seed default pages
            $defaults = [
                [
                    'title'          => 'About Us',
                    'slug'           => 'about',
                    'content'        => '<h1>About Stylish Case BD</h1><p>Welcome to Stylish Case BD. We provide premium mobile cases, MagSafe covers, lens protectors, and phone accessories crafted for style, grip, and protection.</p>',
                    'footer_section' => 'Company',
                    'sort_order'     => 1,
                ],
                [
                    'title'          => 'Contact Us',
                    'slug'           => 'contact',
                    'content'        => '<h1>Contact Us</h1><p>Get in touch with our customer care team via phone or email.</p>',
                    'footer_section' => 'Company',
                    'sort_order'     => 2,
                ],
                [
                    'title'          => 'Terms & Conditions',
                    'slug'           => 'terms',
                    'content'        => '<h1>Terms & Conditions</h1><p>Please read our store terms and shopping conditions carefully.</p>',
                    'footer_section' => 'Legal',
                    'sort_order'     => 1,
                ],
                [
                    'title'          => 'Privacy Policy',
                    'slug'           => 'privacy',
                    'content'        => '<h1>Privacy Policy</h1><p>Your privacy and data security are our top priorities.</p>',
                    'footer_section' => 'Legal',
                    'sort_order'     => 2,
                ],
                [
                    'title'          => 'Return & Refund Policy',
                    'slug'           => 'return-policy',
                    'content'        => '<h1>Return & Refund Policy</h1><p>We offer hassle-free 7-day returns and model exchanges for unused mobile accessories in original packaging.</p>',
                    'footer_section' => 'Help',
                    'sort_order'     => 1,
                ],
            ];

            foreach ($defaults as $page) {
                Page::create($page);
            }
        }
    }

    /**
     * GET /api/v1/pages
     * Public storefront listing for Footer links
     */
    public function index(): JsonResponse
    {
        try {
            $pages = Page::where('is_published', true)
                ->orderBy('sort_order')
                ->orderBy('title')
                ->get();
        } catch (\Illuminate\Database\QueryException $e) {
            $this->ensureTableExists();
            $pages = Page::where('is_published', true)
                ->orderBy('sort_order')
                ->orderBy('title')
                ->get();
        }

        return response()->json([
            'success' => true,
            'data'    => $pages,
        ]);
    }

    /**
     * GET /api/v1/pages/{slug}
     * Public page detail by slug
     */
    public function show(string $slug): JsonResponse
    {
        try {
            $page = Page::where('slug', $slug)
                ->where('is_published', true)
                ->first();
        } catch (\Illuminate\Database\QueryException $e) {
            $this->ensureTableExists();
            $page = Page::where('slug', $slug)
                ->where('is_published', true)
                ->first();
        }

        if (!$page) {
            return response()->json([
                'success' => false,
                'message' => 'Page not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data'    => $page,
        ]);
    }

    /**
     * GET /api/v1/admin/pages
     * Admin listing (includes unpublished)
     */
    public function adminIndex(): JsonResponse
    {
        $this->ensureTableExists();

        $pages = Page::orderBy('sort_order')
            ->orderBy('title')
            ->get();

        return response()->json([
            'success' => true,
            'data'    => $pages,
        ]);
    }

    /**
     * POST /api/v1/admin/pages
     * Admin create page
     */
    public function store(Request $request): JsonResponse
    {
        $this->ensureTableExists();

        $validated = $request->validate([
            'title'          => ['required', 'string', 'max:255'],
            'slug'           => ['nullable', 'string', 'max:255', 'unique:pages,slug'],
            'content'        => ['nullable', 'string'],
            'meta_title'     => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string'],
            'is_published'   => ['nullable', 'boolean'],
            'show_in_footer' => ['nullable', 'boolean'],
            'footer_section' => ['nullable', 'string'],
            'sort_order'     => ['nullable', 'integer'],
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['title']);
        }

        $page = Page::create($validated);

        activity('pages')
            ->causedBy(auth()->user())
            ->performedOn($page)
            ->log("Page '{$page->title}' created");

        return response()->json([
            'success' => true,
            'message' => 'Page created successfully.',
            'data'    => $page,
        ], 201);
    }

    /**
     * PUT /api/v1/admin/pages/{id}
     * Admin update page
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $this->ensureTableExists();

        $page = Page::findOrFail($id);

        $validated = $request->validate([
            'title'          => ['sometimes', 'required', 'string', 'max:255'],
            'slug'           => ['sometimes', 'required', 'string', 'max:255', "unique:pages,slug,{$id}"],
            'content'        => ['nullable', 'string'],
            'meta_title'     => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string'],
            'is_published'   => ['nullable', 'boolean'],
            'show_in_footer' => ['nullable', 'boolean'],
            'footer_section' => ['nullable', 'string'],
            'sort_order'     => ['nullable', 'integer'],
        ]);

        $page->update($validated);

        activity('pages')
            ->causedBy(auth()->user())
            ->performedOn($page)
            ->log("Page '{$page->title}' updated");

        return response()->json([
            'success' => true,
            'message' => 'Page updated successfully.',
            'data'    => $page->fresh(),
        ]);
    }

    /**
     * DELETE /api/v1/admin/pages/{id}
     * Admin delete custom page
     */
    public function destroy(int $id): JsonResponse
    {
        $this->ensureTableExists();

        $page = Page::findOrFail($id);

        activity('pages')
            ->causedBy(auth()->user())
            ->log("Page '{$page->title}' deleted");

        $page->delete();

        return response()->json([
            'success' => true,
            'message' => 'Page deleted successfully.',
        ]);
    }
}
