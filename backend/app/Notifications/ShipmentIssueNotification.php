<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ShipmentIssueNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $orderId,
        public string $orderNumber,
        public string $issueType, // 'failed_booking' or 'stuck_shipment'
        public string $errorMessage,
        public ?string $trackingCode = null
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $subject = $this->issueType === 'failed_booking'
            ? "Shipment Dispatch Failure: Order #{$this->orderNumber}"
            : "Stuck Shipment Alert: Order #{$this->orderNumber}";

        $message = (new MailMessage)
            ->subject($subject)
            ->line("An issue was flagged for shipment on Order #{$this->orderNumber}.")
            ->line("Issue Type: " . str_replace('_', ' ', strtoupper($this->issueType)))
            ->line("Details: {$this->errorMessage}");

        if ($this->trackingCode) {
            $message->line("Tracking Code: {$this->trackingCode}");
        }

        $frontendUrl = rtrim((string) config('app.frontend_url', config('app.url')), '/');

        return $message
            ->action('View Shipments Dashboard', "{$frontendUrl}/adminportal/superadmin/shipments")
            ->line('Please review the shipments dashboard or failed bookings queue to resolve this item.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'order_id'      => $this->orderId,
            'order_number'  => $this->orderNumber,
            'issue_type'    => $this->issueType,
            'error_message' => $this->errorMessage,
            'tracking_code' => $this->trackingCode,
            'message'       => "Shipment issue for Order #{$this->orderNumber}: {$this->errorMessage}",
        ];
    }
}
