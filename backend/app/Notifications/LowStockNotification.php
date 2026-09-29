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
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("Low Stock Alert: {$this->itemName} ({$this->itemSku})")
            ->line("The item '{$this->itemName}' (SKU: {$this->itemSku}) has reached low stock level.")
            ->line("Current Stock: {$this->currentStock}")
            ->line("Reorder Threshold: {$this->reorderLevel}")
            ->action('View Inventory', url('/adminportal/superadmin/products/stock'))
            ->line('Please initiate a purchase order or production work order to replenish stock.');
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
