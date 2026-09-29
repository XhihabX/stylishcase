<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subject ?? 'Notification from XSITE' }}</title>
    <style>
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #F8FAFC;
            margin: 0;
            padding: 0;
            color: #0F1B4C;
        }
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            margin-top: 40px;
            margin-bottom: 40px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            border: 1px solid #E2E8F0;
        }
        .header {
            background-color: #0F1B4C;
            padding: 32px 24px;
            text-align: center;
        }
        .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 24px;
            font-weight: 700;
            letter-spacing: 1px;
        }
        .content {
            padding: 40px 32px;
        }
        .content h2 {
            margin-top: 0;
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .content p {
            line-height: 1.6;
            margin-bottom: 24px;
            font-size: 15px;
            color: #334155;
        }
        .button-wrap {
            text-align: center;
            margin: 32px 0;
        }
        .btn {
            display: inline-block;
            background-color: #4F46E5;
            color: #ffffff !important;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 15px;
        }
        .footer {
            background-color: #F1F5F9;
            padding: 24px;
            text-align: center;
            font-size: 13px;
            color: #64748B;
            border-top: 1px solid #E2E8F0;
        }
        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
        }
        .data-table th, .data-table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #E2E8F0;
        }
        .data-table th {
            font-weight: 600;
            color: #475569;
            font-size: 13px;
            text-transform: uppercase;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>XSITE</h1>
        </div>
        <div class="content">
            <h2>{{ $greeting ?? 'Hello!' }}</h2>
            
            @foreach($introLines as $line)
                <p>{!! nl2br(e($line)) !!}</p>
            @endforeach

            @if(isset($actionText) && isset($actionUrl))
                <div class="button-wrap">
                    <a href="{{ $actionUrl }}" class="btn">{{ $actionText }}</a>
                </div>
            @endif

            @foreach($outroLines as $line)
                <p>{!! nl2br(e($line)) !!}</p>
            @endforeach
            
            <p style="margin-top: 32px;">
                Best regards,<br>
                <strong>The XSITE Team</strong>
            </p>
        </div>
        <div class="footer">
            &copy; {{ date('Y') }} XSITE Marketplace. All rights reserved.
        </div>
    </div>
</body>
</html>
