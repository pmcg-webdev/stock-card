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
        Schema::create('stock_balances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')
                ->constrained('products')
                ->restrictOnDelete()
                ->restrictOnUpdate();
            
            $table->unsignedBigInteger('lot_id')->nullable();
            $table->unsignedBigInteger('serial_id')->nullable();
            $table->unsignedBigInteger('lot_key')
                ->storedAs('COALESCE(lot_id, 0)')
                ->invisible();
            $table->unsignedBigInteger('serial_key')
                ->storedAs('COALESCE(serial_id, 0)')
                ->invisible();

            $table->unsignedBigInteger('quantity')->default(0);
            $table->timestamp('created_at');
            $table->timestamp('updated_at')->nullable();

            // Composite key n' Indexes
            $table->index(['product_id', 'lot_id']);
            $table->index(['product_id', 'serial_id']);
            $table->unique(
                ['product_id', 'lot_key', 'serial_key'], 'uq_stock_bal'
            );

            $table->foreign(['product_id', 'lot_id'])
                ->references(['product_id', 'id'])->on('lots')
                ->restrictOnDelete()
                ->restrictOnUpdate();
            $table->foreign(['product_id', 'serial_id'])
                ->references(['product_id', 'id'])->on('serials')
                ->restrictOnDelete()
                ->restrictOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stock_balances');
    }
};
