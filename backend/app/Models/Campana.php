<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Campana extends Model
{
    protected $table = 'campanas';

    protected $fillable = [
        'nombre',
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'activa',
    ];

    protected $casts = [
        'activa' => 'boolean',
    ];

    // Las donaciones de esta campaña: las que traen el mismo utm_campaign
    public function donaciones(): HasMany
    {
        return $this->hasMany(Donacion::class, 'utm_campaign', 'utm_campaign');
    }
}