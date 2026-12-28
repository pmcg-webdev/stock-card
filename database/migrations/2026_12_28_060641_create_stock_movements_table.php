<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('stock_movements', function (Blueprint $table) {
            $table->id();
            
            $table->foreignId('transaction_id')
                ->constrained('stock_transactions')
                ->restrictOnDelete()
                ->restrictOnUpdate();
            $table->foreignId('balance_id')
                ->constrained('stock_balances')
                ->restrictOnDelete()
                ->restrictOnUpdate();
            $table->unsignedBigInteger('quantity');

            $table->foreignId('reverses_movement_id')
                ->nullable()
                ->unique()
                ->constrained('stock_movements')
                ->restrictOnDelete()
                ->restrictOnUpdate();
            $table->timestamp('created_at');

            // Indexes
            $table->index(['transaction_id', 'id']);
            $table->index(['balance_id', 'id']);
        });

        // DB::statement('ALTER TABLE stockcard_movements ADD CONSTRAINT chk_stockcard_movement_quantity CHECK (quantity > 0)');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
