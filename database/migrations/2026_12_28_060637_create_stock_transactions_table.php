<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('stock_transactions', function (Blueprint $table) {
            $table->id();
            $table->string('entry_type', 10);
            $table->string('entry_purpose', 30)->default('NORMAL');
            $table->string('reference', 255)->nullable();
            $table->text('remarks')->nullable();
            
            $table->foreignId('actor_id')->nullable()
                ->constrained('users')
                ->restrictOnDelete()
                ->restrictOnUpdate();
            
            $table->dateTime('transaction_at');
            $table->dateTime('posted_at');
            $table->char('posting_key', 36)->unique();
            $table->timestamp('created_at');

            // Indexes
            $table->index(['posted_at', 'id']);
            $table->index(['transaction_at', 'id']);
            $table->index(['actor_id', 'posted_at']);
        });

        // Enforce valid transaction purposes.
        DB::statement(<<<'SQL'
            ALTER TABLE stock_transactions
                ADD CONSTRAINT chk_stock_transaction_entry_purpose
                    CHECK (entry_purpose IN ('NORMAL', 'REVERSAL'))
        SQL);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_transactions');
    }
};
