<!DOCTYPE html>
<html>
<head>
    <title>Delivery Completed</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #F8FAFC; color: #333; padding: 20px;">
    <div style="background-color: #ffffff; margin: 0 auto; max-width: 600px; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);">
        <h1 style="color: #4F46E5; margin-top: 0; font-size: 24px; text-align: center;">Your Order is Ready!</h1>
        <p>Hi {{ $order->customer->name ?? 'Guest' }},</p>
        <p>Great news! Your recent order (<strong>#{{ $order->order_number }}</strong>) has been processed, and your digital items are now available for access.</p>
        
        <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 20px; margin: 30px 0;">
            <h2 style="color: #0F1B4C; margin-top: 0; font-size: 18px; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px;">Order Summary</h2>
            @foreach($order->items as $item)
                @php $delivery = $item->delivery; @endphp
                <div style="margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #E2E8F0;">
                    <h3 style="margin-top: 0; color: #111827; font-size: 16px;">{{ $item->product->title ?? 'Product Removed' }}</h3>
                    
                    @if($delivery)
                        @if($delivery->delivery_type == 'license_key')
                            <p style="margin-bottom: 4px; font-size: 14px; color: #64748b;">License Key(s):</p>
                            <div style="background: #fff; padding: 12px; border: 1px dashed #CBD5E1; border-radius: 4px; font-family: monospace; color: #0F1B4C; font-size: 15px; font-weight: bold; white-space: pre-wrap;">{{ $delivery->delivered_content }}</div>
                        
                        @elseif($delivery->delivery_type == 'account_credentials')
                            <p style="margin-bottom: 4px; font-size: 14px; color: #64748b;">Account Credentials:</p>
                            <div style="background: #fff; padding: 12px; border: 1px dashed #CBD5E1; border-radius: 4px; font-family: monospace; color: #0F1B4C; font-size: 15px; white-space: pre-wrap;">{{ $delivery->delivered_content }}</div>
                        
                        @elseif($delivery->delivery_type == 'download')
                            <p style="margin-bottom: 8px; font-size: 14px; color: #64748b;">Your Download Link (Expires in 24 hours):</p>
                            <a href="{{ $delivery->delivered_content }}" style="display: inline-block; background-color: #4F46E5; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">Download File</a>
                        
                        @elseif($delivery->delivery_type == 'manual')
                            <p style="font-size: 14px; color: #b45309; font-weight: bold;">Status: Waiting for Vendor to manually deliver.</p>
                            <p style="font-size: 13px; color: #64748b; margin-top: 4px;">You will receive another email once the vendor completes the delivery.</p>
                        @endif
                    @else
                        <p style="font-size: 14px; color: #dc2626;">Delivery processing failed. Please contact support.</p>
                    @endif
                </div>
            @endforeach
        </div>
        
        <p style="color: #64748b; font-size: 14px;">If you have an account, you can also view these details in your dashboard at any time.</p>
        <p>Thanks,<br>The XSITE Team</p>
    </div>
</body>
</html>
