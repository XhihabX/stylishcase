<?php

namespace App\Services;

use App\Models\Account;
use App\Models\CourierRemittance;
use App\Models\JournalEntryLine;
use App\Models\Order;
use Exception;

class CourierFinanceService
{
    public function __construct(
        private SteadfastApiClient $client,
        private AccountingService  $accountingService,
    ) {}

    /**
     * Fetch current live wallet balance from Steadfast API.
     */
    public function getSteadfastBalance(): float
    {
        try {
            $res = $this->client->getBalance();
            return (float) ($res['current_balance'] ?? $res['balance'] ?? 0.0);
        } catch (Exception $e) {
            return 0.0;
        }
    }

    /**
     * Calculate current net Courier Receivable balance (Money Steadfast owes but hasn't paid yet).
     * Formula: Sum(Debits on Account 1070) - Sum(Credits on Account 1070)
     */
    public function getOutstandingReceivable(): float
    {
        $acc = Account::where('code', '1070')->first();
        if (!$acc) {
            return 0.0;
        }

        $debits = JournalEntryLine::where('account_id', $acc->id)->sum('debit');
        $credits = JournalEntryLine::where('account_id', $acc->id)->sum('credit');

        return (float) ($debits - $credits);
    }

    /**
     * Post COD Delivery Ledger Entry.
     * Debit: Courier Receivable (1070)
     * Credit: E-commerce Sales Revenue (4010)
     */
    public function postCodDeliveryLedgerEntry(Order $order): void
    {
        try {
            $receivableAccId = $this->accountingService->getAccountIdByCode('1070');
            $revenueAccId    = $this->accountingService->getAccountIdByCode($order->channel === 'pos' ? '4020' : '4010');

            // Check if COD receivable OR revenue was already posted for this order (prevents double revenue if Admin marked paid first)
            $alreadyPosted = JournalEntryLine::whereIn('account_id', [$receivableAccId, $revenueAccId])
                ->whereHas('journalEntry', fn($q) => $q->where('reference_type', Order::class)->where('reference_id', $order->id))
                ->exists();

            if ($alreadyPosted) {
                return; // Already posted
            }

            $amount = (float) $order->grand_total;
            if ($amount <= 0) return;

            $this->accountingService->postEntry(
                entryDate: now()->toDateString(),
                lines: [
                    ['account_id' => $receivableAccId, 'debit' => $amount, 'credit' => 0.0, 'memo' => "COD Receivable for Order #{$order->order_number}"],
                    ['account_id' => $revenueAccId,    'debit' => 0.0, 'credit' => $amount, 'memo' => "COD Delivery Revenue for Order #{$order->order_number}"],
                ],
                referenceType: Order::class,
                referenceId: $order->id,
                notes: "COD Shipment Delivered (Steadfast)"
            );
        } catch (Exception $e) {
            \Illuminate\Support\Facades\Log::warning("COD Delivery Ledger Posting error for Order #{$order->id}: {$e->getMessage()}");
        }
    }

    /**
     * Sync Steadfast payouts/remittances list and post double-entry ledger entries.
     * Debit: Bank (1020) / Cash (1010)
     * Credit: Courier Receivable (1070)
     */
    public function syncRemittances(): array
    {
        $syncedCount = 0;
        $totalAmount = 0.0;

        try {
            $response = $this->client->getPaymentsList();
            $payments = $response['payments'] ?? $response['data'] ?? [];

            $bankAccId       = $this->accountingService->getAccountIdByCode('1020');
            $receivableAccId = $this->accountingService->getAccountIdByCode('1070');

            foreach ($payments as $payment) {
                $remittanceId = (string) ($payment['id'] ?? $payment['invoice_id'] ?? $payment['trx_id'] ?? '');
                $amount       = (float) ($payment['amount'] ?? $payment['total_amount'] ?? 0.0);
                $reference    = (string) ($payment['reference'] ?? $payment['invoice'] ?? $remittanceId);
                $dateStr      = $payment['created_at'] ?? $payment['date'] ?? now()->toDateTimeString();

                if (!$remittanceId || $amount <= 0) {
                    continue;
                }

                // Avoid duplicating already synced remittance
                $existing = CourierRemittance::where('remittance_id', $remittanceId)->first();
                if ($existing) {
                    continue;
                }

                // Post balanced double-entry ledger journal
                $entry = $this->accountingService->postEntry(
                    entryDate: date('Y-m-d', strtotime($dateStr)),
                    lines: [
                        ['account_id' => $bankAccId,       'debit' => $amount, 'credit' => 0.0, 'memo' => "Steadfast Payout Received (Ref: {$reference})"],
                        ['account_id' => $receivableAccId, 'debit' => 0.0, 'credit' => $amount, 'memo' => "Courier Receivable Settlement (Ref: {$reference})"],
                    ],
                    referenceType: CourierRemittance::class,
                    notes: "Steadfast Courier Remittance Payout"
                );

                // Create CourierRemittance record
                CourierRemittance::create([
                    'courier'          => 'steadfast',
                    'remittance_id'    => $remittanceId,
                    'reference'        => $reference,
                    'amount'           => $amount,
                    'remittance_date'  => $dateStr,
                    'status'           => 'completed',
                    'raw_data'         => $payment,
                    'journal_entry_id' => $entry->id,
                ]);

                $syncedCount++;
                $totalAmount += $amount;
            }
        } catch (Exception $e) {
            \Illuminate\Support\Facades\Log::error("Steadfast Remittance Sync error: " . $e->getMessage());
            return [
                'success'      => false,
                'error'        => $e->getMessage(),
                'synced_count' => $syncedCount,
                'total_amount' => $totalAmount,
            ];
        }

        return [
            'success'      => true,
            'synced_count' => $syncedCount,
            'total_amount' => $totalAmount,
        ];
    }
}
