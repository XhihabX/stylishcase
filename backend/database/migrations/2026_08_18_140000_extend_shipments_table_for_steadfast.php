<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('shipments', function (Blueprint $table) {
            if (!Schema::hasColumn('shipments', 'consignment_id')) {
                $table->string('consignment_id')->nullable()->after('courier');
            }
            if (!Schema::hasColumn('shipments', 'tracking_code')) {
                $table->string('tracking_code')->nullable()->after('consignment_id');
            }
            if (!Schema::hasColumn('shipments', 'invoice')) {
                $table->string('invoice')->nullable()->after('tracking_code');
            }
            if (!Schema::hasColumn('shipments', 'cod_amount')) {
                $table->decimal('cod_amount', 12, 2)->default(0)->after('status');
            }
            if (!Schema::hasColumn('shipments', 'delivery_fee')) {
                $table->decimal('delivery_fee', 12, 2)->default(0)->after('cod_amount');
            }
            if (!Schema::hasColumn('shipments', 'note')) {
                $table->text('note')->nullable()->after('delivery_fee');
            }
            if (!Schema::hasColumn('shipments', 'recipient_name')) {
                $table->string('recipient_name')->nullable()->after('note');
            }
            if (!Schema::hasColumn('shipments', 'recipient_phone')) {
                $table->string('recipient_phone')->nullable()->after('recipient_name');
            }
            if (!Schema::hasColumn('shipments', 'recipient_address')) {
                $table->text('recipient_address')->nullable()->after('recipient_phone');
            }
            if (!Schema::hasColumn('shipments', 'booked_at')) {
                $table->timestamp('booked_at')->nullable()->after('courier_response');
            }
            if (!Schema::hasColumn('shipments', 'tracking_source')) {
                $table->string('tracking_source', 20)->default('api')->after('delivered_at');
            }
            if (!Schema::hasColumn('shipments', 'last_synced_at')) {
                $table->timestamp('last_synced_at')->nullable()->after('tracking_source');
            }
        });
    }

    public function down(): void
    {
        Schema::table('shipments', function (Blueprint $table) {
            $table->dropColumn([
                'consignment_id',
                'tracking_code',
                'invoice',
                'cod_amount',
                'delivery_fee',
                'note',
                'recipient_name',
                'recipient_phone',
                'recipient_address',
                'booked_at',
                'tracking_source',
                'last_synced_at',
            ]);
        });
    }
};
