<!DOCTYPE html>
<html>
<head>
    <title>Security Alert: New Bank Account Added</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f8fafc; color: #1e293b; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background: #ffffff; padding: 30px; border-radius: 8px; border: 1px solid #e2e8f0;">
        <h2 style="color: #dc2626; margin-top: 0;">Security Alert</h2>
        <p>Hello {{ $bankAccount->vendor->name }},</p>
        <p>A new bank account has just been added to your vendor wallet as a withdrawal method.</p>
        
        <div style="background: #f1f5f9; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0;"><strong>Bank Name:</strong> {{ $bankAccount->bank_name }}</p>
            <p style="margin: 0 0 10px 0;"><strong>Account Name:</strong> {{ $bankAccount->account_name }}</p>
            <p style="margin: 0;"><strong>Account Number:</strong> ****{{ substr($bankAccount->account_number, -4) }}</p>
        </div>

        <p>For security purposes, this account cannot be deleted for 90 days. If you did not add this bank account, please contact our support team immediately to secure your account.</p>
        
        <p style="margin-top: 30px;">Thanks,<br>The XSite Team</p>
    </div>
</body>
</html>
