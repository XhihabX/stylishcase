<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function __construct(private SettingsService $settingsService) {}

    public function index(): JsonResponse
    {
        try {
            return response()->json([
                'success' => true,
                'data'    => $this->settingsService->all(),
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'data'    => [],
                'message' => 'Error retrieving settings: ' . $e->getMessage()
            ]);
        }
    }

    public function updateGroup(Request $request, string $group): JsonResponse
    {
        try {
            $data = $request->validate([
                'settings' => ['required', 'array'],
            ]);

            $this->settingsService->updateGroup($group, $data['settings']);

            return response()->json([
                'success' => true,
                'message' => ucfirst($group) . ' settings updated successfully.'
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error: ' . implode(', ', \Illuminate\Support\Arr::flatten($e->errors())),
            ], 422);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Server error: ' . $e->getMessage(),
            ], 500);
        }
    }

    private const ALLOWED_UPLOAD_FOLDERS = [
        'settings',
        'banners',
        'homepage',
        'logos',
        'branding',
        'products',
        'general',
    ];

    public function uploadLogo(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'logo' => ['required', 'file', 'mimes:jpeg,png,jpg,gif,webp,svg', 'max:5120'],
            ]);

            $path = $this->storeFileSafely($request->file('logo'), 'settings', 'public');
            
            $this->settingsService->updateGroup('general', [
                'site_logo' => ['value' => $path, 'is_encrypted' => false]
            ]);

            return response()->json([
                'success'  => true,
                'logo_url' => asset('storage/' . preg_replace('/^\/?storage\//', '', $path)),
                'message'  => 'Site logo uploaded successfully.'
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Logo upload error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function uploadImage(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'image'  => ['required', 'file', 'mimes:jpeg,png,jpg,gif,webp,svg', 'max:10240'],
                'folder' => ['nullable', 'string', 'max:50'],
            ]);

            $requestedFolder = trim((string) $request->input('folder', 'settings'), "/\\ \t\n\r");
            $folder = in_array($requestedFolder, self::ALLOWED_UPLOAD_FOLDERS, true) ? $requestedFolder : 'settings';
            $path = $this->storeFileSafely($request->file('image'), $folder, 'public');

            return response()->json([
                'success'   => true,
                'image_url' => asset('storage/' . preg_replace('/^\/?storage\//', '', $path)),
                'path'      => $path,
                'message'   => 'Image uploaded successfully.'
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Image upload error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function testMetaCapi(Request $request, \App\Services\MetaCapiService $capiService): JsonResponse
    {
        try {
            $pixelId     = $request->input('facebook_pixel_id');
            $accessToken = $request->input('facebook_capi_token');
            $testCode    = $request->input('facebook_test_event_code');

            $result = $capiService->testCapiConnection($pixelId, $accessToken, $testCode);

            return response()->json($result, $result['success'] ? 200 : 400);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Meta CAPI Test Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    private function storeFileSafely($file, string $folder = 'settings', string $disk = 'public'): string
    {
        $folder = in_array($folder, self::ALLOWED_UPLOAD_FOLDERS, true) ? $folder : 'settings';
        $allowedExt = ['jpeg', 'jpg', 'png', 'gif', 'webp', 'svg'];
        $rawExt = strtolower((string) ($file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'jpg'));
        $extension = in_array($rawExt, $allowedExt, true) ? $rawExt : 'jpg';
        $filename = \Illuminate\Support\Str::random(40) . '.' . $extension;
        $relativePath = $folder . '/' . $filename;

        $targetDir = storage_path('app/public/' . $folder);
        if (!file_exists($targetDir)) {
            @mkdir($targetDir, 0755, true);
        }

        $fullPath = $targetDir . '/' . $filename;

        // Sanitize SVG uploads against embedded scripts / event handlers
        if ($extension === 'svg') {
            $svgRaw = file_get_contents($file->getRealPath());
            $svgClean = preg_replace('/<script\b[^>]*>(.*?)<\/script>/is', '', (string) $svgRaw);
            $svgClean = preg_replace('/\bon[a-z]+\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', (string) $svgClean);
            $svgClean = preg_replace('/javascript\s*:/i', '', (string) $svgClean);
            file_put_contents($fullPath, $svgClean);
        } else {
            // 1. Primary: Use Laravel's native UploadedFile move method
            try {
                $file->move($targetDir, $filename);
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("File move fallback triggered for {$relativePath}: " . $e->getMessage());
                $srcPath = $file->getRealPath();
                if ($srcPath && file_exists($srcPath)) {
                    @file_put_contents($fullPath, file_get_contents($srcPath));
                }
            }
        }

        // 2. Mirror file to public_html/storage and public/storage if directories exist
        $mirrorDirs = [
            public_path('storage/' . $folder),
            base_path('../public_html/storage/' . $folder),
        ];

        foreach ($mirrorDirs as $mDir) {
            try {
                if (file_exists(dirname($mDir)) || str_contains($mDir, 'public_html')) {
                    if (!file_exists($mDir)) {
                        @mkdir($mDir, 0755, true);
                    }
                    if (file_exists($fullPath)) {
                        @copy($fullPath, $mDir . '/' . $filename);
                    }
                }
            } catch (\Throwable $e) {
                // Ignore secondary mirror exceptions
            }
        }

        return $relativePath;
    }
}
