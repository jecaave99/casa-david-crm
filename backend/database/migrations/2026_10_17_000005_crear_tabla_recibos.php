<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recibos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('donacion_id')->unique()->constrained('donaciones')->cascadeOnDelete();
            $table->string('numero')->unique();
            $table->date('fecha_emision');
            $table->enum('tipo', ['fiscal', 'comprobante'])->default('comprobante');
            $table->string('monto_en_letras');
            $table->string('ruta_pdf')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recibos');
    }
};
