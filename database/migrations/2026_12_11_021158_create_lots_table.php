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
        Schema::create('lots', function (Blueprint $table) {
            $table->id();

            $table->foreignId('product_id')->constrained('products')
                ->restrictOnDelete()
                ->restrictOnUpdate();

            $table->string('lot_number', 60);
            $table->date('expiry_date')->nullable();
            $table->date('expiry_date_key')
                ->storedAs("COALESCE(expiry_date, CAST('1000-01-01' AS DATE))")
                ->invisible();

            $table->timestamps();
            $table->softDeletes();

            // Composite / Indexes
            $table->unique([
                'product_id', 'id',
            ], 'lots_product_id_unique');
            $table->index(['product_id', 'expiry_date']);

            $table->unique(
                ['product_id', 'lot_number', 'expiry_date_key'],
                'uq_lot_product_number_expiry'
            );
        });
        
        // Check Validations
        DB::statement(<<<'SQL'
            ALTER TABLE lots
                ADD CONSTRAINT chk_lot_expiry_key
                CHECK (
                    expiry_date IS NULL
                    OR expiry_date > '1000-01-01'
                )
        SQL);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lots');
    }
};
