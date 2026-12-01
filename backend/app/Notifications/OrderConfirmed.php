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
        $mail = (new MailMessage)
            ->subject('Order Confirmation - ' . $this->order->order_number)
            ->greeting('Hello ' . ($this->order->guest_name ?? $notifiable->name ?? 'Customer') . ',')
            ->line('Thank you for your order! We are currently processing it.')
            ->line('Order Number: ' . $this->order->order_number)
            ->line('Grand Total: ' . $this->order->currency . ' ' . $this->order->grand_total);

        // Optionally list items if needed here.

        $mail->action('View Order', url('/'))
             ->line('Thank you for shopping with Stylish Case BD!');

        return $mail;
    }
}
