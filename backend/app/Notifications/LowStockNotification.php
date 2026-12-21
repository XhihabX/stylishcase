<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LowStockNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $itemName,
        public string $itemSku,
        public float $currentStock,
        public float $reorderLevel,
        public string $itemType
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $frontendUrl = rtrim((string) config('app.frontend_url', config('app.url')), '/');

        return (new MailMessage)
            ->subject("Low Stock Alert: {$this->itemName} ({$this->itemSku})")
            ->line("The product '{$this->itemName}' (SKU: {$this->itemSku}) has reached low stock level.")
            ->line("Current Stock: {$this->currentStock}")
            ->line("Reorder Threshold: {$this->reorderLevel}")
            ->action('View Inventory', "{$frontendUrl}/adminportal/superadmin/products/stock")
            ->line('Please restock this item soon to avoid running out of stock on the storefront.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'item_name'     => $this->itemName,
            'item_sku'      => $this->itemSku,
            'current_stock' => $this->currentStock,
            'reorder_level' => $this->reorderLevel,
            'item_type'     => $this->itemType,
            'message'       => "Low stock alert for {$this->itemName} ({$this->currentStock} remaining).",
        ];
    }
}
