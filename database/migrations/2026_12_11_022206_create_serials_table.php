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
        Schema::create('serials', function (Blueprint $table) {
            $table->id();

            $table->foreignId('product_id')->constrained('products')
                ->restrictOnDelete()
                ->restrictOnUpdate();

            $table->foreignId('lot_id')->nullable();

            $table->string('serial_number', 60);
            $table->date('expiration_date')->nullable();
            $table->unsignedBigInteger('quantity_on_hand')->default(0);

            $table->timestamps();
            $table->softDeletes();

            // Composites
            $table->unique([
                'product_id', 'serial_number',
            ], 'serials_product_number_unique');

            $table->unique([
                'product_id', 'id',
            ], 'serials_product_id_unique');

            $table->foreign([
                'product_id', 'lot_id',
            ], 'serials_product_lot_foreign')
                ->references(['product_id', 'id'])
                ->on('lots')
                ->restrictOnDelete()
                ->restrictOnUpdate();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('serials');
    }
};
