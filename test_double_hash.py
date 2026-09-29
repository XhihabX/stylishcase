import subprocess

php_code = """<?php
require __DIR__ . '/backend/vendor/autoload.php';
$app = require_once __DIR__ . '/backend/bootstrap/app.php';
$app->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap();

$user = new App\\Models\\User();
$user->password = Illuminate\\Support\\Facades\\Hash::make('ChangeMe@2026!');
echo "Stored Hash: " . $user->password . "\n";
echo "Check Raw Password: " . (Illuminate\\Support\\Facades\\Hash::check('ChangeMe@2026!', $user->password) ? "VALID" : "INVALID (DOUBLE HASHED)") . "\n";

$user2 = new App\\Models\\User();
$user2->password = 'ChangeMe@2026!';
echo "Stored Hash 2: " . $user2->password . "\n";
echo "Check Raw Password 2: " . (Illuminate\\Support\\Facades\\Hash::check('ChangeMe@2026!', $user2->password) ? "VALID" : "INVALID") . "\n";
"""

with open("test_dh.php", "w", encoding="utf-8") as f:
    f.write(php_code)

res = subprocess.check_output("php test_dh.php", shell=True).decode()
print(res)
