<?php
/**
 * Stylish Case BD PHP 8.1 & cPanel Compatibility Layer
 * Provides native polyfills for PHP 8.2 features used by Laravel 11.
 */

namespace Random;

if (!class_exists('Random\Randomizer', false)) {
    class Randomizer {
        public function shuffleArray(array $array): array {
            $keys = array_keys($array);
            shuffle($keys);
            $new = [];
            foreach ($keys as $key) {
                $new[$key] = $array[$key];
            }
            return $new;
        }

        public function pickArrayKeys(array $array, int $num): array {
            if (empty($array) || $num <= 0) {
                return [];
            }
            if ($num === 1) {
                return [array_rand($array)];
            }
            return (array) array_rand($array, min($num, count($array)));
        }

        public function getBytesFromString(string $string, int $length): string {
            $res = '';
            $max = strlen($string) - 1;
            if ($max < 0 || $length <= 0) {
                return '';
            }
            for ($i = 0; $i < $length; $i++) {
                $res .= $string[random_int(0, $max)];
            }
            return $res;
        }

        public function getBytes(int $length): string {
            return random_bytes($length);
        }

        public function getInt(int $min, int $max): int {
            return random_int($min, $max);
        }
    }
}
