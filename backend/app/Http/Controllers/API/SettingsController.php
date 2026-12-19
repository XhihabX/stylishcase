<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function __construct(private SettingsService $settingsService) {}

    private const ALLOWED_GROUPS = [
        'general',
        'shipping',
        'marketing',
        'integrations',
        'courier',
        'couriers',
        'homepage',
        'seo',
        'auth',
        'notifications',
        'payment',
        'payments',
        'storefront',
        'appearance',
        'email',
        'social',
    ];

    private const SECRET_KEY_PATTERNS = [
        'token',
        'secret',
        'password',
        'api_key',
    ];

    private function isSecretKey(string $key): bool
    {
        $lower = strtolower($key);
        foreach (self::SECRET_KEY_PATTERNS as $pattern) {
            if (str_contains($lower, $pattern)) {
                return true;
            }
        }
        return false;
    }

    private function maskSecretValue(mixed $val): mixed
    {
        if (!is_string($val) || $val === '') {
            return $val;
        }
        $len = strlen($val);
        if ($len <= 4) {
            return '••••••••';
        }
        return '••••••••' . substr($val, -4);
    }

    public function index(): JsonResponse
    {
        try {
            $all = $this->settingsService->all();
            $masked = [];
            foreach ($all as $group => $items) {
                if (!is_array($items)) {
                    $masked[$group] = $items;
                    continue;
                }
                foreach ($items as $k => $v) {
                    $masked[$group][$k] = $this->isSecretKey((string) $k) ? $this->maskSecretValue($v) : $v;
                }
            }
            return response()->json([
                'success' => true,
                'data'    => $masked,
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'data'    => [],
                'message' => config('app.debug') ? ('Error retrieving settings: ' . $e->getMessage()) : 'Error retrieving settings.',
            ], 500);
        }
    }

    public function updateGroup(Request $request, string $group): JsonResponse
    {
        try {
            $normalizedGroup = strtolower(trim($group));
            if (!in_array($normalizedGroup, self::ALLOWED_GROUPS, true)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid settings group.',
                ], 422);
            }

            $data = $request->validate([
                'settings' => ['required', 'array'],
            ]);

            // Preserve existing secrets when client sends back masked placeholder (••••••••xxxx),
            // and enforce server-side encryption for secret keys regardless of client payload.
            $sanitized = [];
            foreach ($data['settings'] as $key => $item) {
                $val = is_array($item) && array_key_exists('value', $item) ? $item['value'] : $item;
                if ($this->isSecretKey((string) $key) && is_string($val) && str_starts_with($val, '••••••••')) {
                    continue; // Unchanged masked secret
                }
                if ($this->isSecretKey((string) $key)) {
                    $sanitized[$key] = ['value' => $val, 'is_encrypted' => true];
                } else {
                    $sanitized[$key] = $item;
                }
            }

            if (!empty($sanitized)) {
                $this->settingsService->updateGroup($normalizedGroup, $sanitized);
            }

            return response()->json([
                'success' => true,
                'message' => ucfirst($normalizedGroup) . ' settings updated successfully.'
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error: ' . implode(', ', \Illuminate\Support\Arr::flatten($e->errors())),
            ], 422);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => config('app.debug') ? ('Server error: ' . $e->getMessage()) : 'Unable to save settings.',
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
                'logo' => ['required', 'file', 'mimes:jpeg,png,jpg,gif,webp,avif', 'max:5120'],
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
            \Illuminate\Support\Facades\Log::error('Logo upload error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => config('app.debug') ? ('Logo upload error: ' . $e->getMessage()) : 'Failed to upload site logo. Please try again.',
            ], 500);
        }
    }

    public function uploadImage(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'image'  => ['required', 'file', 'mimes:jpeg,png,jpg,gif,webp,avif', 'max:10240'],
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
            \Illuminate\Support\Facades\Log::error('Settings image upload error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => config('app.debug') ? ('Image upload error: ' . $e->getMessage()) : 'Failed to upload image. Please try again.',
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
            \Illuminate\Support\Facades\Log::error('Meta CAPI test error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => config('app.debug') ? ('Meta CAPI Test Error: ' . $e->getMessage()) : 'Meta CAPI test request failed. Check credentials and server logs.',
            ], 500);
        }
    }

    private function storeFileSafely($file, string $folder = 'settings', string $disk = 'public'): string
    {
        $folder = in_array($folder, self::ALLOWED_UPLOAD_FOLDERS, true) ? $folder : 'settings';
        $allowedExt = ['jpeg', 'jpg', 'png', 'gif', 'webp', 'avif'];
        $rawExt = strtolower((string) ($file->extension() ?: $file->guessExtension() ?: 'jpg'));
        $extension = in_array($rawExt, $allowedExt, true) ? $rawExt : 'jpg';
        $filename = \Illuminate\Support\Str::random(40) . '.' . $extension;
        $relativePath = $folder . '/' . $filename;

        $targetDir = storage_path('app/public/' . $folder);
        if (!file_exists($targetDir)) {
            @mkdir($targetDir, 0755, true);
        }

        $fullPath = $targetDir . '/' . $filename;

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

        if (!file_exists($fullPath) || filesize($fullPath) === 0) {
            throw new \RuntimeException("Failed to persist uploaded image file to storage.");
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
                    if (!@copy($fullPath, $mDir . '/' . $filename)) {
                        \Illuminate\Support\Facades\Log::warning("Failed to mirror uploaded file {$relativePath} to {$mDir}");
                    }
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Mirror exception for {$relativePath}: " . $e->getMessage());
            }
        }

        return $relativePath;
    }
}
