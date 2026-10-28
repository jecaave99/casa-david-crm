<?php

namespace App\Exports;

use App\Models\Donante;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class DonantesExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize
{
    public function query(): Builder
    {
        return Donante::query()
            ->withCount('donaciones')
            ->orderBy('nombre');
    }

    public function headings(): array
    {
        return [
            'ID',
            'Tipo de persona',
            'Nombre',
            'Tipo de documento',
            'Número de documento',
            'Correo',
            'Teléfono',
            'Dirección',
            'Ciudad',
            'País',
            'Idioma',
            'Notas',
            'Cantidad de donaciones',
            'Fecha de registro',
        ];
    }

    public function map($donante): array
    {
        return [
            $donante->id,
            $donante->tipo_persona,
            $donante->nombre,
            $donante->tipo_documento,
            $donante->numero_documento,
            $donante->correo,
            $donante->telefono,
            $donante->direccion,
            $donante->ciudad,
            $donante->pais,
            $donante->idioma,
            $donante->notas,
            $donante->donaciones_count,
            $donante->created_at?->format('Y-m-d H:i'),
        ];
    }
}