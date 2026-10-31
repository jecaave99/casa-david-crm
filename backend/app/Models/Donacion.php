<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Donacion extends Model
{
    
    protected $table = 'donaciones';

    protected $fillable = [
        'donante_id',
        'metodo_pago_id',
        'monto',
        'moneda',
        'estado',
        'referencia',
        'comprobante_ruta',
        'solicita_recibo',
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'confirmada_por',
        'confirmada_en',
        // Añadi las columnas UTM
        'utm_source', 
        'utm_medium', 
        'utm_campaign', 
        'utm_term', 
        'utm_content'
    ];

    protected $casts = [
        'monto' => 'decimal:2',
        'solicita_recibo' => 'boolean',
        'confirmada_en' => 'datetime',
    ];

    public function donante(): BelongsTo
    {
        return $this->belongsTo(Donante::class, 'donante_id');
    }

    public function metodoPago(): BelongsTo
    {
        return $this->belongsTo(MetodoPago::class, 'metodo_pago_id');
    }

    public function confirmadaPor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'confirmada_por');
    }
    
}
