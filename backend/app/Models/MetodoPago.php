<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MetodoPago extends Model
{
    protected $table = 'metodos_pago';

    protected $fillable = [
        'nombre',
        'tipo',
        'moneda',
        'banco',
        'numero_cuenta',
        'tipo_cuenta',
        'titular',
        'instrucciones',
        'url_pago',
        'activo',
    ];

    protected $casts = [
        'activo' => 'boolean',
    ];

    public function donaciones(): HasMany
    {
        return $this->hasMany(Donacion::class, 'metodo_pago_id');
    }
}
