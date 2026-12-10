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
        Schema::create('products', function (Blueprint $table) {
            $table->id();

            $table->string('code', 60);
            $table->string('description', 180);

            $table->foreignId('category_id')->constrained('categories')
                ->restrictOnDelete()
                ->restrictOnUpdate();

            $table->foreignId('unit_id')->constrained('units')
                ->restrictOnDelete()
                ->restrictOnUpdate();

            $table->foreignId('tracking_type_id')->constrained('tracking_types')
                ->restrictOnDelete()
                ->restrictOnUpdate();

            $table->boolean('requires_expiry');

            $table->timestamps();
            $table->softDeletes();

            // Composite
            $table->unique([
                'code', 'description', 'unit_id', 'tracking_type_id',
            ], 'products_identity_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
