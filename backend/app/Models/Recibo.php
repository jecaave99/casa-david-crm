<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Recibo extends Model
{
    protected $table = 'recibos';

    protected $fillable = [
        'donacion_id',
        'numero',
        'fecha_emision',
        'tipo',
        'monto_en_letras',
        'ruta_pdf',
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
    ];

    protected function casts(): array
    {
        return [
            'fecha_emision' => 'date',
            'monto' => 'decimal:2',
            'anio' => 'integer',
            'secuencia' => 'integer',
            'correo_enviado_en' => 'datetime',
        ];
    }

    public function donacion(): BelongsTo
    {
        return $this->belongsTo(Donacion::class, 'donacion_id');
    }
}
