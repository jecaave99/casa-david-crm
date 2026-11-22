<?php

namespace App\Exports;

use App\Models\Campana;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class CampanasExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize
{
    public function query(): Builder
    {
        return Campana::query()
            ->withCount([
                'donaciones',
                'donaciones as confirmadas_count' => fn ($q) => $q->where('estado', 'confirmada'),
            ])
            ->withSum('donaciones', 'monto')
            ->withSum(
                ['donaciones as monto_confirmado' => fn ($q) => $q->where('estado', 'confirmada')],
                'monto'
            )
            ->orderBy('nombre');
    }

    public function headings(): array
    {
        return [
            'ID',
            'Nombre',
            'Fuente (utm_source)',
            'Medio (utm_medium)',
            'Código de campaña (utm_campaign)',
            'Activa',
            'Donaciones',
            'Donaciones confirmadas',
            'Monto total',
            'Monto confirmado',
            'Fecha de creación',
        ];
    }

    public function map($campana): array
    {
        return [
            $campana->id,
            $campana->nombre,
            $campana->utm_source,
            $campana->utm_medium,
            $campana->utm_campaign,
            $campana->activa ? 'Sí' : 'No',
            $campana->donaciones_count,
            $campana->confirmadas_count,
            (float) ($campana->donaciones_sum_monto ?? 0),
            (float) ($campana->monto_confirmado ?? 0),
            $campana->created_at?->format('Y-m-d H:i'),
        ];
    }
}