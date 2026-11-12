<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('recibos', function (Blueprint $table) {
            // Control de numeración consecutiva por año.
            $table->unsignedSmallInteger('anio');
            $table->unsignedInteger('secuencia');

            $table->unique(
                ['anio', 'secuencia'],
                'recibos_anio_secuencia_unique'
            );

            // Fotografía histórica del donante.
            $table->string('donante_nombre');
            $table->string('donante_tipo_persona', 20)->nullable();
            $table->string('donante_correo')->nullable();
            $table->string('documento_tipo', 30)->nullable();
            $table->string('documento_numero', 30)->nullable();

            // Información de la donación.
            $table->string('descripcion');
            $table->decimal('monto', 12, 2);
            $table->string('moneda', 3)->default('HNL');

            // Fotografía histórica de la fundación.
            $table->string('fundacion_nombre');
            $table->string('fundacion_rtn')->nullable();
            $table->string('fundacion_domicilio')->nullable();
            $table->string('fundacion_telefono')->nullable();
            $table->string('fundacion_correo')->nullable();
            $table->string('firmante_nombre')->nullable();
            $table->string('firmante_cargo')->nullable();
            $table->string('numero_autorizacion_sar')->nullable();

            // Control de envío del correo.
            $table->timestamp('correo_enviado_en')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('recibos', function (Blueprint $table) {
            $table->dropUnique('recibos_anio_secuencia_unique');

            $table->dropColumn([
                'anio',
                'secuencia',
                'donante_nombre',
                'donante_tipo_persona',
                'donante_correo',
                'documento_tipo',
                'documento_numero',
                'descripcion',
                'monto',
                'moneda',
                'fundacion_nombre',
                'fundacion_rtn',
                'fundacion_domicilio',
                'fundacion_telefono',
                'fundacion_correo',
                'firmante_nombre',
                'firmante_cargo',
                'numero_autorizacion_sar',
                'correo_enviado_en',
            ]);
        });
    }
};