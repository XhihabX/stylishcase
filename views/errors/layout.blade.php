<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>@yield('title') — XSITE</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      background: #F8FAFC;
      color: #0F172A;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .error-container {
      text-align: center;
      max-width: 480px;
      width: 100%;
    }
    .error-logo {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      margin-bottom: 48px;
    }
    .error-logo-icon {
      width: 40px; height: 40px;
      background: #4F46E5;
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      color: white; font-size: 20px; font-weight: 800;
    }
    .error-logo-text {
      font-size: 22px; font-weight: 800; color: #0F172A;
    }
    .error-code-circle {
      width: 100px; height: 100px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 24px;
      font-size: 36px; font-weight: 800;
    }
    .error-title {
      font-size: 24px; font-weight: 700;
      color: #0F172A; margin-bottom: 12px;
    }
    .error-message {
      font-size: 15px; color: #64748B;
      line-height: 1.6; margin-bottom: 32px;
    }
    .error-actions {
      display: flex; gap: 12px;
      justify-content: center; flex-wrap: wrap;
    }
    .btn-primary {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 11px 24px;
      background: #4F46E5; color: white;
      border: none; border-radius: 6px;
      font-size: 14px; font-weight: 600;
      text-decoration: none; cursor: pointer;
      transition: background 0.2s;
    }
    .btn-primary:hover { background: #3730A3; }
    .btn-secondary {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 11px 24px;
      background: white; color: #64748B;
      border: 1px solid #E2E8F0; border-radius: 6px;
      font-size: 14px; font-weight: 600;
      text-decoration: none; cursor: pointer;
      transition: all 0.2s;
    }
    .btn-secondary:hover { border-color: #4F46E5; color: #4F46E5; }
    .error-divider {
      width: 48px; height: 3px;
      background: #E2E8F0; border-radius: 2px;
      margin: 40px auto;
    }
    .error-help {
      font-size: 13px; color: #94A3B8;
    }
    .error-help a { color: #4F46E5; text-decoration: none; }
  </style>
</head>
<body>
  <div class="error-container">
    <a href="/" class="error-logo">
      <div class="error-logo-icon">X</div>
      <span class="error-logo-text">XSITE</span>
    </a>
    @yield('content')
    <div class="error-divider"></div>
    <p class="error-help">
      Need help?
      <a href="mailto:support@xhihab.com">Contact Support</a>
      &nbsp;·&nbsp;
      <a href="/">Go to Homepage</a>
    </p>
  </div>
</body>
</html>
