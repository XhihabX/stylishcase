<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title>{{ get_setting('platform_name', config('app.name', 'XSITE')) }}</title>

        <!-- Google Fonts: Inter -->
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">

        <!-- FontAwesome -->
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

        <!-- Bootstrap CSS -->
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">

        <!-- Custom CSS -->
        <link rel="stylesheet" href="{{ asset('css/xsite.css') }}">
    </head>
    <body style="background: #F8FAFC; font-family: 'Inter', sans-serif;">
        <div class="min-vh-100 d-flex flex-column justify-content-center align-items-center py-5">
            <div class="mb-4">
                <a href="/" class="text-decoration-none d-flex align-items-center gap-2">
                    <div style="width:40px;height:40px;background:#4F46E5;border-radius:8px;display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:22px;">X</div>
                    <span style="color:#1E293B;font-weight:700;font-size:22px;">{{ get_setting('platform_name', 'XSITE') }}</span>
                </a>
            </div>

            <div class="card border-0 shadow-sm rounded-3 p-4" style="width: 100%; max-width: 420px;">
                {{ $slot }}
            </div>
        </div>

        <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    </body>
</html>
