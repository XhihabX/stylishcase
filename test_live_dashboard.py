import requests
import json

s = requests.Session()

# 1. Get CSRF cookie
r1 = s.get('https://mirfashion.shop/sanctum/csrf-cookie')
print("CSRF Cookie:", r1.status_code)

# 2. Login
login_data = {
    'email': 'admin@yourdomain.com',
    'password': 'ChangeMe@2026!'
}
s.headers.update({
    'Referer': 'https://mirfashion.shop/adminportal/superadmin/login',
    'Accept': 'application/json'
})
r2 = s.post('https://mirfashion.shop/api/v1/admin/auth/login', json=login_data)
print("Login:", r2.status_code, r2.text)

token = None
try:
    token = r2.json()['data']['token']
    print("Got token!")
except:
    pass

# 3. Hit dashboard API
if token:
    s.headers.update({
        'Authorization': f'Bearer {token}'
    })
    r3 = s.get('https://mirfashion.shop/api/v1/dashboard/summary?period=today')
    print("Dashboard Response:")
    print(json.dumps(r3.json(), indent=2))
