<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class SettingsService
{
    private const CACHE_KEY = 'app_settings';
    private const CACHE_TTL = 86400; // 24 hours

    /**
     * Get all settings as a nested array [group][key] = value
     */
    public function all(): array
    {
        if (!Schema::hasTable('settings')) {
            return [];
        }

        try {
            return Cache::remember(self::CACHE_KEY, self::CACHE_TTL, function () {
                $settings = DB::table('settings')->get();
                $grouped = [];

                foreach ($settings as $setting) {
                    if (!isset($grouped[$setting->group])) {
                        $grouped[$setting->group] = [];
                    }
                    
                    $value = $setting->value;
                    if ($setting->is_encrypted && $value) {
                        try {
                            $value = Crypt::decryptString($value);
                        } catch (\Throwable $e) {
                            $value = null;
                        }
                    }

                    $grouped[$setting->group][$setting->key] = $value;
                }

                return $grouped;
            });
        } catch (\Throwable $e) {
            return [];
        }
    }

    /**
     * Get a specific setting value
     */
    public function get(string $group, string $key, $default = null)
    {
        $all = $this->all();
        return $all[$group][$key] ?? $default;
    }

    /**
     * Update settings in bulk for a specific group
     */
    public function updateGroup(string $group, array $data): void
    {
        // Auto-create settings table if it doesn't exist yet in DB
        if (!Schema::hasTable('settings')) {
            Schema::create('settings', function ($table) {
                $table->id();
                $table->string('group');
                $table->string('key');
                $table->text('value')->nullable();
                $table->boolean('is_encrypted')->default(false);
                $table->timestamps();
                $table->unique(['group', 'key']);
            });
        }

        foreach ($data as $key => $payload) {
            $value = null;
            $isEncrypted = false;

            if (is_array($payload)) {
                $value = $payload['value'] ?? null;
                $isEncrypted = (bool)($payload['is_encrypted'] ?? false);
            } else {
                $value = $payload;
            }

            if ($value !== null) {
                $value = (string)$value;
            }

            if ($isEncrypted && $value) {
                try {
                    $value = Crypt::encryptString($value);
                } catch (\Throwable $e) {
                    $isEncrypted = false;
                }
            }

            DB::table('settings')->updateOrInsert(
                ['group' => $group, 'key' => $key],
                [
                    'value'        => $value,
                    'is_encrypted' => $isEncrypted ? 1 : 0,
                    'updated_at'   => now(),
                    'created_at'   => now(),
                ]
            );
        }

        try {
            Cache::forget(self::CACHE_KEY);
            Cache::forget('storefront_config_payload');
        } catch (\Throwable $e) {}
    }
}
