<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Secure Access | {{ function_exists('get_setting') ? get_setting('platform_name', 'XSITE') : 'XSITE' }}</title>
    <!-- Fonts & Icons -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <!-- Bootstrap -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body {
            background-color: #0F172A; /* Deep Navy / Slate 900 */
            color: #F8FAFC;
            font-family: 'Inter', sans-serif;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background-image: radial-gradient(circle at top right, rgba(99, 102, 241, 0.15), transparent 400px),
                              radial-gradient(circle at bottom left, rgba(220, 38, 38, 0.15), transparent 400px);
        }
        .admin-login-card {
            background: rgba(30, 41, 59, 0.7);
            backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            padding: 48px;
            width: 100%;
            max-width: 440px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        }
        .brand-logo {
            font-size: 28px;
            font-weight: 800;
            color: #F8FAFC;
            text-align: center;
            margin-bottom: 8px;
            letter-spacing: -1px;
        }
        .brand-logo i {
            color: #6366F1;
        }
        .portal-subtitle {
            text-align: center;
            font-size: 13px;
            color: #94A3B8;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-bottom: 40px;
        }
        .form-control {
            background: rgba(15, 23, 42, 0.6) !important;
            border: 1px solid rgba(255, 255, 255, 0.1) !important;
            color: #F8FAFC !important;
            border-radius: 12px !important;
            padding: 14px 16px !important;
            font-size: 14px !important;
            transition: all 0.3s ease !important;
        }
        .form-control:focus {
            background: rgba(15, 23, 42, 0.8) !important;
            border-color: #6366F1 !important;
            box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.15) !important;
        }
        .form-control::placeholder {
            color: #64748B;
        }
        .form-label {
            font-size: 12px;
            font-weight: 600;
            color: #CBD5E1;
            margin-bottom: 8px;
            display: flex;
            justify-content: space-between;
        }
        .btn-secure {
            background: linear-gradient(135deg, #6366F1, #4F46E5);
            color: #fff;
            border: none;
            padding: 14px;
            border-radius: 12px;
            font-weight: 700;
            font-size: 15px;
            width: 100%;
            margin-top: 16px;
            transition: all 0.3s ease;
            box-shadow: 0 8px 16px rgba(99, 102, 241, 0.25);
        }
        .btn-secure:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 20px rgba(99, 102, 241, 0.35);
        }
        .alert-error {
            background: rgba(239, 68, 68, 0.1);
            border: 1px solid rgba(239, 68, 68, 0.3);
            color: #FCA5A5;
            border-radius: 12px;
            padding: 16px;
            font-size: 13px;
            margin-bottom: 24px;
        }
        .alert-error ul {
            margin: 0;
            padding-left: 20px;
        }
        .footer-note {
            text-align: center;
            font-size: 12px;
            color: #64748B;
            margin-top: 32px;
            line-height: 1.5;
        }
    </style>
</head>
<body>

    <div class="admin-login-card">
        <div class="brand-logo">
            <i class="fas fa-cube"></i> {{ function_exists('get_setting') ? get_setting('platform_name', 'XSITE') : 'XSITE' }}
        </div>
        <div class="portal-subtitle">Secure Admin Portal</div>

        @if ($errors->any())
            <div class="alert-error">
                <ul class="mb-0">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        @php
            $adminSlug = function_exists('get_setting') ? get_setting('admin_login_slug', 'admin/login') : 'admin/login';
        @endphp

        <form action="{{ url('/' . ltrim($adminSlug, '/')) }}" method="POST">
            @csrf
            <div class="mb-4">
                <label class="form-label">Administrator Email</label>
                <div class="position-relative">
                    <input type="email" name="email" class="form-control" placeholder="admin@{{ request()->getHost() }}" required autofocus>
                </div>
            </div>
            
            <div class="mb-4">
                <label class="form-label">
                    Access Token
                    <span style="color:#64748B;font-weight:400;font-size:11px;">(Password)</span>
                </label>
                <div class="position-relative">
                    <input type="password" name="password" class="form-control" placeholder="••••••••••••" required>
                </div>
            </div>

            <button type="submit" class="btn-secure">
                <i class="fas fa-shield-halved me-2"></i> Authenticate
            </button>
        </form>

        <div class="footer-note">
            <i class="fas fa-lock me-1"></i> End-to-end encrypted session.<br>Unauthorized access is strictly prohibited and logged.
        </div>
    </div>

</body>
</html>
