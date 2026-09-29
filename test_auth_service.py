import subprocess

php_code = """<?php
require __DIR__ . '/backend/vendor/autoload.php';
$app = require_once __DIR__ . '/backend/bootstrap/app.php';
$app->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap();

$authService = app(App\\Services\\AuthService::class);
try {
    $res = $authService->adminLogin('admin@mirfashion.com', 'ChangeMe@2026!');
    echo "SUCCESS! User ID: " . $res['user']->id . ", Token: " . $res['token'] . "\n";
} catch (\\Throwable $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
"""

with open("test_as.php", "w", encoding="utf-8") as f:
    f.write(php_code)

res = subprocess.check_output("php test_as.php", shell=True).decode()
print(res)
