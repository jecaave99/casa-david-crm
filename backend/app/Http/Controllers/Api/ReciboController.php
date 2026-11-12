<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Recibo;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;

class ReciboController extends Controller
{
    /**
     * Listar los recibos registrados.
     */
    public function index(): JsonResponse
    {
        $recibos = Recibo::query()
            ->select([
                'id',
                'donacion_id',
                'numero',
                'fecha_emision',
                'donante_nombre',
                'donante_correo',
                'documento_tipo',
                'documento_numero',
                'monto',
                'moneda',
                'ruta_pdf',
            ])
            ->orderByDesc('fecha_emision')
            ->orderByDesc('id')
            ->paginate(15);

        return response()->json($recibos);
    }

    /**
     * Generar el PDF y guardarlo en almacenamiento privado.
     */
    public function generar(int $id): JsonResponse
    {
        $recibo = Recibo::findOrFail($id);

        $pdf = Pdf::loadView('recibos.pdf', [
            'recibo' => $recibo,
        ])->setPaper('letter', 'portrait');

        $ruta = 'recibos/' . $recibo->numero . '.pdf';

        $guardado = Storage::disk('local')->put(
            $ruta,
            $pdf->output()
        );

        if (! $guardado) {
            throw new RuntimeException(
                'No fue posible guardar el PDF del recibo.'
            );
        }

        $recibo->update([
            'ruta_pdf' => $ruta,
        ]);

        return response()->json([
            'message' => 'PDF del recibo generado correctamente.',
            'recibo' => $recibo->fresh(),
        ]);
    }

    /**
     * Descargar el PDF de un recibo.
     */
    public function descargar(int $id): Response|JsonResponse
    {
        $recibo = Recibo::findOrFail($id);

        if (
            ! $recibo->ruta_pdf ||
            ! Storage::disk('local')->exists($recibo->ruta_pdf)
        ) {
            return response()->json([
                'message' => 'El PDF de este recibo todavía no está disponible.',
            ], 404);
        }

        return Storage::disk('local')->download(
            $recibo->ruta_pdf,
            $recibo->numero . '.pdf',
            ['Content-Type' => 'application/pdf']
        );
    }
}