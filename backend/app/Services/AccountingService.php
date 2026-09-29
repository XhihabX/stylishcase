<?php

namespace App\Services;

use App\Models\Account;
use App\Models\JournalEntry;
use App\Models\JournalEntryLine;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class AccountingService
{
    /**
     * Post a balanced double-entry journal transaction.
     *
     * @param array $lines List of lines: [['account_id' => int, 'debit' => float, 'credit' => float, 'memo' => ?string], ...]
     */
    public function postEntry(
        string  $entryDate,
        array   $lines,
        ?string $referenceType = null,
        ?int    $referenceId   = null,
        ?string $notes         = null,
        ?int    $createdBy     = null
    ): JournalEntry {
        if (empty($lines)) {
            throw new InvalidArgumentException("Journal entry must contain at least one debit and one credit line.");
        }

        $totalDebit = 0.0;
        $totalCredit = 0.0;

        foreach ($lines as $line) {
            $totalDebit += (float) ($line['debit'] ?? 0);
            $totalCredit += (float) ($line['credit'] ?? 0);
        }

        // Validate double-entry balancing rule: Total Debit MUST equal Total Credit
        if (abs($totalDebit - $totalCredit) > 0.001) {
            $formattedDebit = number_format($totalDebit, 2);
            $formattedCredit = number_format($totalCredit, 2);
            throw new InvalidArgumentException("Unbalanced journal entry: Total Debit ({$formattedDebit}) must equal Total Credit ({$formattedCredit})");
        }

        return DB::transaction(function () use ($entryDate, $lines, $referenceType, $referenceId, $notes, $createdBy) {
            // Generate entry_number: JE-YYYYMMDD-XXXX
            $datePrefix = date('Ymd', strtotime($entryDate));
            $countToday = JournalEntry::whereDate('created_at', now()->toDateString())->count() + 1;
            $entryNumber = sprintf('JE-%s-%04d', $datePrefix, $countToday);

            $entry = JournalEntry::create([
                'entry_number'   => $entryNumber,
                'entry_date'     => $entryDate,
                'reference_type' => $referenceType,
                'reference_id'   => $referenceId,
                'notes'          => $notes,
                'created_by'     => $createdBy,
            ]);

            foreach ($lines as $line) {
                JournalEntryLine::create([
                    'journal_entry_id' => $entry->id,
                    'account_id'       => $line['account_id'],
                    'debit'            => (float) ($line['debit'] ?? 0),
                    'credit'           => (float) ($line['credit'] ?? 0),
                    'memo'             => $line['memo'] ?? null,
                ]);
            }

            return $entry->load('lines.account');
        });
    }

    /**
     * Helper method to lookup an Account ID by its code.
     */
    public function getAccountIdByCode(string $code): int
    {
        $account = Account::where('code', $code)->first();
        if (!$account) {
            throw new InvalidArgumentException("Account with code '{$code}' does not exist in Chart of Accounts.");
        }
        return $account->id;
    }
}
