<?php

namespace App\Exports;

use App\Models\Donacion;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class DonacionesExport implements FromQuery, WithHeadings, WithMapping, ShouldAutoSize
{
    public function query(): Builder
    {
        return Donacion::query()
            ->with(['donante', 'metodoPago', 'confirmadaPor'])
            ->when($this->desde, fn ($q) => $q->whereDate('created_at', '>=', $this->desde))
            ->when($this->hasta, fn($q) => $q->whereDate('created_at', '<=', $this->hasta))
            ->latest();
    }

    public function headings(): array
    {
        return [
            'ID', 'Fecha', 'Donante', 'Monto', 'Moneda', 'Método de pago',
            'Estado', 'Referencia', '¿Solicita recibo?', 'UTM source',
            'UTM medium', 'UTM campaign', 'Confirmada por', 'Fecha de confirmación',
        ];
    }

    public function map($donacion): array
    {
        return [
            $donacion->id,
            $donacion->created_at?->format('Y-m-d H:i'),
            $donacion->donante?->nombre,
            $donacion->monto,
            $donacion->moneda,
            $donacion->metodoPago?->nombre,
            $donacion->estado,
            $donacion->referencia,
            $donacion->solicita_recibo ? 'Sí' : 'No',
            $donacion->utm_source,
            $donacion->utm_medium,
            $donacion->utm_campaign,
            $donacion->confirmadaPor?->name,
            $donacion->confirmada_en?->format('Y-m-d H:i'),
        ];
    }
    public function __construct(
        private ?string $desde = null,
        private ?string $hasta = null,
    )
    {}

}