<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fundacion', function (Blueprint $table) {
            $table->id();
            $table->string('nombre_legal');
            $table->string('rtn');
            $table->string('domicilio')->nullable();
            $table->string('telefono')->nullable();
            $table->string('correo')->nullable();
            $table->string('firmante_nombre')->nullable();
            $table->string('firmante_cargo')->nullable();
            $table->string('numero_autorizacion_sar')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fundacion');
    }
};
