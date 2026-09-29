import subprocess
import json

php_code = """
require __DIR__ . '/backend/vendor/autoload.php';
$app = require_once __DIR__ . '/backend/bootstrap/app.php';

$kernel = $app->make(Illuminate\\Contracts\\Http\\Kernel::class);

$request = Illuminate\\Http\\Request::create('/api/v1/auth/admin/login', 'POST', [
    'email' => 'admin@mirfashion.com',
    'password' => 'ChangeMe@2026!'
]);

$response = $kernel->handle($request);
echo "STATUS: " . $response->getStatusCode() . "\n";
echo "BODY: " . $response->getContent() . "\n";
"""

with open("test_req.php", "w", encoding="utf-8") as f:
    f.write(php_code)

res = subprocess.check_output("php test_req.php", shell=True).decode()
print(res)
