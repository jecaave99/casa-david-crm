<?php

namespace App\Services;

use App\Models\Recibo;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ReciboPdfService
{
    /**
     * Genera el PDF del recibo y lo guarda en el almacenamiento por defecto
     * (en el servidor es el bucket, que no se borra al actualizar la app).
     */
    public function guardar(Recibo $recibo): Recibo
    {
        $pdf = Pdf::loadView('recibos.pdf', [
            'recibo' => $recibo,
        ])->setPaper('letter', 'portrait');

        $ruta = 'recibos/' . $recibo->numero . '.pdf';

        if (! Storage::put($ruta, $pdf->output())) {
            throw new RuntimeException('No fue posible guardar el PDF del recibo.');
        }

        $recibo->update(['ruta_pdf' => $ruta]);

        return $recibo;
    }
}