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
        Schema::create('lots', function (Blueprint $table) {
            $table->id();

            $table->foreignId('product_id')->constrained('products')
                ->restrictOnDelete()
                ->restrictOnUpdate();

            $table->string('lot_number', 60);
            $table->date('expiration_date')->nullable();
            $table->unsignedBigInteger('quantity_on_hand')->default(0);

            $table->timestamps();
            $table->softDeletes();

            // Composite
            $table->unique([
                'product_id', 'lot_number',
            ], 'lots_product_number_unique');

            $table->unique([
                'product_id', 'id',
        ], 'lots_product_id_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lots');
    }
};
