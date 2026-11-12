<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fundacion extends Model
{
    protected $table = 'fundacion';

    protected $fillable = [
        'nombre_legal',
        'rtn',
        'domicilio',
        'telefono',
        'correo',
        'firmante_nombre',
        'firmante_cargo',
        'numero_autorizacion_sar',
    ];
}
