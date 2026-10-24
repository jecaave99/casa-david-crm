<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('metodos_pago', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->enum('tipo', ['transferencia', 'link_pago']);
            $table->enum('moneda', ['HNL', 'USD'])->default('HNL');
            $table->string('banco')->nullable();
            $table->string('numero_cuenta')->nullable();
            $table->enum('tipo_cuenta', ['ahorro', 'cheques'])->nullable();
            $table->string('titular')->nullable();
            $table->text('instrucciones')->nullable();
            $table->string('url_pago')->nullable();
            $table->boolean('activo')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('metodos_pago');
    }
};
