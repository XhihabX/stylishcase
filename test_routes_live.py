import urllib.request
import json
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

urls = [
    ("POST", "https://mirfashion.shop/api/v1/auth/admin/login", {"email":"admin@mirfashion.com","password":"ChangeMe@2026!"}),
    ("POST", "https://mirfashion.shop/api/v1/auth/login", {"email":"admin@mirfashion.com","password":"ChangeMe@2026!"}),
    ("GET", "https://mirfashion.shop/api/v1/storefront/init", None),
]

for method, url, data in urls:
    payload = json.dumps(data).encode() if data else None
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    req = urllib.request.Request(url, data=payload, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, context=ctx) as resp:
            print(f"[{method}] {url} -> STATUS: {resp.status}")
            print("  BODY:", resp.read().decode("utf-8", "ignore")[:300])
    except urllib.error.HTTPError as e:
        print(f"[{method}] {url} -> HTTP ERROR: {e.code}")
        print("  BODY:", e.read().decode("utf-8", "ignore")[:300])
    except Exception as e:
        print(f"[{method}] {url} -> EXCEPTION: {e}")
