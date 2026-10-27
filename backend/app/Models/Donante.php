<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Donante extends Model
{
    protected $table = 'donantes';

    protected $fillable = [
        'tipo_persona',
        'nombre',
        'tipo_documento',
        'numero_documento',
        'correo',
        'telefono',
        'direccion',
        'ciudad',
        'pais',
        'idioma',
        'notas',
    ];

    public function donaciones(): HasMany
    {
        return $this->hasMany(Donacion::class, 'donante_id');
    }
}
