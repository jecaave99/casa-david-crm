<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donacion;
use App\Models\Recibo;
use App\Services\ReciboPdfService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class ReciboController extends Controller
{
    /**
     * Listar los recibos emitidos y las donaciones pendientes de confirmar.
     * Las pendientes todavía no tienen recibo: se muestran como "pendiente".
     */
    public function index(): JsonResponse
    {
        $emitidos = Recibo::query()
            ->get([
                'id',
                'donacion_id',
                'numero',
                'fecha_emision',
                'donante_nombre',
                'documento_tipo',
                'documento_numero',
                'monto',
                'moneda',
            ])
            ->map(fn (Recibo $r) => [
                'id' => $r->id,
                'donacion_id' => $r->donacion_id,
                'numero' => $r->numero,
                'fecha_emision' => $r->fecha_emision?->toDateString(),
                'donante_nombre' => $r->donante_nombre,
                'documento_tipo' => $r->documento_tipo,
                'documento_numero' => $r->documento_numero,
                'monto' => $r->monto,
                'moneda' => $r->moneda,
                'estado' => 'emitido',
            ]);

        $etiquetas = [
            'rtn' => 'RTN',
            'identidad' => 'Identidad',
            'pasaporte' => 'Pasaporte',
            'otro' => 'Otro documento',
        ];

        $pendientes = Donacion::query()
            ->with('donante:id,nombre,tipo_documento,numero_documento')
            ->where('estado', 'pendiente')
            ->get()
            ->map(fn (Donacion $d) => [
                'id' => null,
                'donacion_id' => $d->id,
                'numero' => null,
                'fecha_emision' => $d->created_at?->toDateString(),
                'donante_nombre' => $d->donante?->nombre,
                'documento_tipo' => $etiquetas[$d->donante?->tipo_documento] ?? null,
                'documento_numero' => $d->donante?->numero_documento,
                'monto' => $d->monto,
                'moneda' => $d->moneda,
                'estado' => 'pendiente',
            ]);

        $todos = $emitidos
            ->concat($pendientes)
            ->sortBy([['fecha_emision', 'desc'], ['donacion_id', 'desc']])
            ->values();

        return response()->json(['data' => $todos]);
    }

    /**
     * Generar el PDF y guardarlo (se usa solo si hace falta rehacerlo).
     */
    public function generar(int $id, ReciboPdfService $pdfService): JsonResponse
    {
        $recibo = $pdfService->guardar(Recibo::findOrFail($id));

        return response()->json([
            'message' => 'PDF del recibo generado correctamente.',
            'recibo' => $recibo->fresh(),
        ]);
    }

    /**
     * Descargar el PDF de un recibo.
     * Normalmente ya está guardado desde que se confirmó la donación.
     * Si por alguna razón no existe (por ejemplo, recibos antiguos), se genera aquí.
     */
    public function descargar(int $id, ReciboPdfService $pdfService): Response
    {
        $recibo = Recibo::findOrFail($id);

        if (! $recibo->ruta_pdf || ! Storage::exists($recibo->ruta_pdf)) {
            $recibo = $pdfService->guardar($recibo);
        }

        return Storage::download(
            $recibo->ruta_pdf,
            $recibo->numero . '.pdf',
            ['Content-Type' => 'application/pdf']
        );
    }
}