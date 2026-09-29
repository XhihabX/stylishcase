<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\CashRegisterSession;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PosController extends Controller
{
    public function __construct(private OrderService $orderService) {}

    public function currentSession(Request $request): JsonResponse
    {
        $session = CashRegisterSession::where('opened_by', $request->user()->id)
            ->where('status', 'open')
            ->first();

        return response()->json([
            'success' => true,
            'data'    => $session
        ]);
    }

    public function openSession(Request $request): JsonResponse
    {
        $request->validate([
            'location_id'     => ['required', 'exists:locations,id'],
            'terminal_name'   => ['required', 'string', 'max:255'],
            'opening_balance' => ['required', 'numeric', 'min:0'],
        ]);

        $existing = CashRegisterSession::where('opened_by', $request->user()->id)
            ->where('status', 'open')
            ->first();

        if ($existing) {
            return response()->json(['success' => false, 'message' => 'You already have an open session.'], 400);
        }

        $session = CashRegisterSession::create([
            'location_id'              => $request->location_id,
            'terminal_name'            => $request->terminal_name,
            'opened_by'                => $request->user()->id,
            'opening_balance'          => $request->opening_balance,
            'closing_balance_expected' => $request->opening_balance,
            'status'                   => 'open',
            'opened_at'                => now(),
        ]);

        return response()->json(['success' => true, 'data' => $session]);
    }

    public function closeSession(Request $request, CashRegisterSession $session): JsonResponse
    {
        if ($session->opened_by !== $request->user()->id || $session->status !== 'open') {
            return response()->json(['success' => false, 'message' => 'Invalid session.'], 403);
        }

        $request->validate([
            'closing_balance_counted' => ['required', 'numeric', 'min:0'],
        ]);

        $session->update([
            'closing_balance_counted' => $request->closing_balance_counted,
            'status'                  => 'closed',
            'closed_at'               => now(),
        ]);

        return response()->json(['success' => true, 'data' => $session]);
    }

    public function searchVariants(Request $request): JsonResponse
    {
        $query = trim((string) $request->query('q'));

        $variants = ProductVariant::with(['product.images', 'stocks'])
            ->where(function ($q) {
                $q->where('is_active', true)
                  ->orWhereNull('is_active');
            })
            ->whereHas('product', function ($pq) {
                $pq->where('status', 'active')
                   ->orWhereNull('status');
            })
            ->when(!empty($query), function ($q) use ($query) {
                $q->where(function ($sub) use ($query) {
                    $sub->where('sku', 'like', "%{$query}%")
                        ->orWhere('barcode', 'like', "%{$query}%")
                        ->orWhere('size', 'like', "%{$query}%")
                        ->orWhere('color', 'like', "%{$query}%")
                        ->orWhereHas('product', fn($pq) => $pq->where('name', 'like', "%{$query}%"));
                });
            })
            ->take(50)
            ->get();

        return response()->json(['success' => true, 'data' => $variants]);
    }

    public function checkout(Request $request): JsonResponse
    {
        $data = $request->validate([
            'items'            => ['required', 'array', 'min:1'],
            'items.*.variant_id'=> ['required', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'payment_method'   => ['required', 'in:cash,card,bkash,nagad,rocket'],
            'discount_total'   => ['nullable', 'numeric', 'min:0'],
            'customer_name'    => ['nullable', 'string', 'max:255'],
            'customer_phone'   => ['nullable', 'string', 'max:50'],
        ]);

        $data['channel'] = 'pos';
        $data['location_id'] = 1; // Default to main location instead of session location
        $data['placed_by'] = $request->user()->id;
        $data['shipping_fee'] = 0; // POS has no shipping fee usually
        $data['guest_name'] = $data['customer_name'] ?? 'Walk-in Customer';
        $data['guest_phone'] = $data['customer_phone'] ?? null;

        try {
            DB::beginTransaction();

            $order = $this->orderService->createOrder($data);
            
            // Mark as delivered immediately
            $this->orderService->updateStatus($order, 'delivered', $request->user()->id, 'POS Sale completed');
            
            // Mark as paid
            $order->payments()->create([
                'method' => $data['payment_method'],
                'amount' => $order->grand_total,
                'status' => 'completed',
                'transaction_id' => 'POS-' . time(),
            ]);
            $order->payment_status = 'paid';
            $order->save();

            // Update expected balance if cash
            if ($data['payment_method'] === 'cash') {
                $session->increment('closing_balance_expected', $order->grand_total);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Sale completed',
                'data'    => $order
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function processReturn(Request $request): JsonResponse
    {
        $session = CashRegisterSession::where('opened_by', $request->user()->id)->where('status', 'open')->first();
        if (!$session) {
            return response()->json(['success' => false, 'message' => 'You must open a register session first.'], 403);
        }

        $data = $request->validate([
            'order_id'            => ['required', 'exists:orders,id'],
            'returned_items'      => ['required', 'array', 'min:1'],
            'returned_items.*.id' => ['required', 'exists:order_items,id'],
            'returned_items.*.qty'=> ['required', 'integer', 'min:1'],
            'refund_amount'       => ['required', 'numeric', 'min:0'],
        ]);

        try {
            DB::beginTransaction();

            $order = Order::with('items')->findOrFail($data['order_id']);

            foreach ($data['returned_items'] as $returnedItem) {
                $orderItem = $order->items->firstWhere('id', $returnedItem['id']);
                if (!$orderItem) continue;
                
                // Return to stock
                app(\App\Services\ProductStockService::class)->adjustStock(
                    $orderItem->product_variant_id,
                    $session->location_id,
                    $returnedItem['qty'],
                    'stock_in',
                    "POS Return for Order #{$order->id}"
                );
            }

            // Update order status to returned
            $this->orderService->updateStatus($order, 'returned', $request->user()->id, 'POS Return processed');

            // Adjust session expected balance (if cash refund)
            $session->decrement('closing_balance_expected', $data['refund_amount']);

            // Create a negative payment record for refund
            $order->payments()->create([
                'method' => 'cash',
                'amount' => -$data['refund_amount'],
                'status' => 'completed',
                'transaction_id' => 'REFUND-' . time(),
            ]);

            // Post double-entry accounting ledger entry for refund
            try {
                $accountingService = app(\App\Services\AccountingService::class);
                $refundAmount = (float) $data['refund_amount'];
                if ($refundAmount > 0) {
                    $returnAccId = $accountingService->getAccountIdByCode('5050');
                    $cashAccId   = $accountingService->getAccountIdByCode('1010'); // POS session refund is cash outflow

                    $accountingService->postEntry(
                        entryDate: now()->toDateString(),
                        lines: [
                            ['account_id' => $returnAccId, 'debit' => $refundAmount, 'credit' => 0.0, 'memo' => "POS refund for Order #{$order->order_number}"],
                            ['account_id' => $cashAccId,   'debit' => 0.0, 'credit' => $refundAmount, 'memo' => "Cash refund disbursed for POS Order #{$order->order_number}"],
                        ],
                        referenceType: Order::class,
                        referenceId: $order->id,
                        notes: "POS Refund Disbursed",
                        createdBy: $request->user()->id
                    );
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Ledger error for POS refund on Order #{$order->id}: {$e->getMessage()}");
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Return processed successfully.',
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }
}
