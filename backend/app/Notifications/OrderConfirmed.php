<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderConfirmed extends Notification implements ShouldQueue
{
    use Queueable;

    private Order $order;

    public function __construct(Order $order)
    {
        $this->order = $order;
    }

    public function via($notifiable)
    {
        return ['mail'];
    }

    public function toMail($notifiable)
    {
        $frontendBase = rtrim((string) config('app.frontend_url', 'https://stylishcasebd.com'), '/');
        $trackUrl = $frontendBase . '/track-order?order=' . urlencode((string) $this->order->order_number);

        $mail = (new MailMessage)
            ->subject('Order Confirmed #' . $this->order->order_number . ' — Stylish Case BD')
            ->greeting('Hello ' . ($this->order->guest_name ?? $notifiable->name ?? 'Customer') . ',')
            ->line('Thank you for your order! We have received it and our team is preparing your parcel.')
            ->line('Order Number: #' . $this->order->order_number)
            ->line('Grand Total: ' . ($this->order->currency ?? 'BDT') . ' ' . number_format((float) $this->order->grand_total, 0));

        if ($this->order->relationLoaded('items') && $this->order->items->isNotEmpty()) {
            foreach ($this->order->items->take(10) as $it) {
                $mail->line('• ' . ($it->name_snapshot ?? 'Item') . ' × ' . (int) $it->quantity . ' — ৳' . number_format((float) $it->line_total, 0));
            }
        }

        $mail->action('Track Your Order', $trackUrl)
             ->line('Thank you for shopping with Stylish Case BD!');

        return $mail;
    }
}
