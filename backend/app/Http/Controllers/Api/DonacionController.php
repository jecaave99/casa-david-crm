<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donacion;
use App\Services\ReciboService;
use App\Mail\DonacionConfirmadaMail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage; // para descargar el comprobante

class DonacionController extends Controller
{
    // GET /api/admin/donaciones?estado=pendiente&donante_id=1&moneda=HNL&desde=2026-10-01&hasta=2026-10-31&buscar=texto
    public function index(Request $request)
    {
        $query = Donacion::query()->with([
            'donante:id,nombre,correo',
            'metodoPago:id,nombre,tipo',
        ]);

        if ($estado = $request->query('estado')) {
            $query->where('estado', $estado);
        }

        if ($donanteId = $request->query('donante_id')) {
            $query->where('donante_id', $donanteId);
        }

        if ($metodoId = $request->query('metodo_pago_id')) {
            $query->where('metodo_pago_id', $metodoId);
        }

        if ($moneda = $request->query('moneda')) {
            $query->where('moneda', $moneda);
        }

        if ($desde = $request->query('desde')) {
            $query->whereDate('created_at', '>=', $desde);
        }

        if ($hasta = $request->query('hasta')) {
            $query->whereDate('created_at', '<=', $hasta);
        }

        if ($buscar = $request->query('buscar')) {
            $query->where(function ($q) use ($buscar) {
                $q->where('referencia', 'like', "%{$buscar}%")
                    ->orWhereHas('donante', function ($d) use ($buscar) {
                        $d->where('nombre', 'like', "%{$buscar}%")
                            ->orWhere('correo', 'like', "%{$buscar}%");
                    });
            });
        }

        return $query->latest()
            ->paginate($request->integer('por_pagina', 15));
    }

    // POST /api/admin/donaciones (registro manual; queda pendiente)
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate($this->reglas());

        $donacion = Donacion::create($datos);

        return response()->json(
            $this->conRelaciones($donacion->refresh()),
            201
        );
    }

    // GET /api/admin/donaciones/{id}
    public function show(Donacion $donacion)
    {
        return $donacion->load([
            'donante:id,nombre,correo,telefono',
            'metodoPago:id,nombre,tipo,moneda',
            'confirmadaPor:id,name',
        ]);
    }

    // PUT/PATCH /api/admin/donaciones/{id}
    public function update(Request $request, Donacion $donacion)
    {
        if ($donacion->estado === 'confirmada') {
            return response()->json([
                'mensaje' => 'Una donación confirmada ya no se puede editar.',
            ], 409);
        }

        $datos = $request->validate($this->reglas($donacion));

        $donacion->update($datos);

        return $this->conRelaciones($donacion);
    }

    // DELETE /api/admin/donaciones/{id}
    public function destroy(Donacion $donacion): JsonResponse
    {
        if ($donacion->estado === 'confirmada') {
            return response()->json([
                'mensaje' => 'Una donación confirmada no se puede eliminar.',
            ], 409);
        }

        $donacion->delete();

        return response()->json(null, 204);
    }

    // PUT/PATCH /api/admin/donaciones/{id}/estado
    // Al confirmar, genera automáticamente el recibo.
    public function cambiarEstado(
        Request $request,
        $id,
        ReciboService $reciboService
    ): JsonResponse {
        $datos = $request->validate([
            'estado' => ['required', 'in:confirmada,rechazada'],
        ]);

        return DB::transaction(function () use (
            $datos,
            $id,
            $reciboService
        ) {
            // Bloquear la donación durante el proceso.
            $donacion = Donacion::with('donante')
                ->lockForUpdate()
                ->findOrFail($id);

            // Una donación confirmada no puede rechazarse después.
            if (
                $donacion->estado === 'confirmada'
                && $datos['estado'] === 'rechazada'
            ) {
                return response()->json([
                    'mensaje' => 'Una donación confirmada no puede rechazarse.',
                ], 409);
            }

            $yaEstabaConfirmada = $donacion->estado === 'confirmada';

            if ($datos['estado'] === 'confirmada') {
                $donacion->update([
                    'estado' => 'confirmada',
                    'confirmada_por' => Auth::id(),
                    'confirmada_en' => $donacion->confirmada_en ?? now(),
                ]);

                // Crear el recibo o recuperar el existente.
                $recibo = $reciboService->crear($donacion);

                // Generar y guardar el PDF del recibo de una vez, para que
                // en la tabla de recibos solo haya que descargarlo.
                if (! $recibo->ruta_pdf) {
                    try {
                        app(\App\Services\ReciboPdfService::class)->guardar($recibo);
                    } catch (\Throwable $e) {
                        Log::warning('No se pudo guardar el PDF del recibo: ' . $e->getMessage());
                    }
                }

                // Avisar al donante solo la primera vez que se confirma.
                            // Avisar al donante solo la primera vez que se confirma.
                if (! $yaEstabaConfirmada && $recibo->donante_correo) {
                    try {
                        Mail::to($recibo->donante_correo)
                            ->send(new DonacionConfirmadaMail($recibo, (bool) $donacion->solicita_recibo));
                    } catch (\Throwable $e) {
                        Log::warning('No se pudo enviar el correo de confirmación: ' . $e->getMessage());
                    }
                }
            } else {
                $donacion->update([
                    'estado' => 'rechazada',
                ]);

                $recibo = null;
            }

            return response()->json([
                'message' => 'Estado actualizado correctamente.',
                'donacion' => $donacion->fresh()->load([
                    'donante:id,nombre,correo',
                    'metodoPago:id,nombre,tipo',
                    'confirmadaPor:id,name',
                ]),
                'recibo' => $recibo,
            ]);
        });
    }

    private function conRelaciones(Donacion $donacion): Donacion
    {
        return $donacion->load([
            'donante:id,nombre,correo',
            'metodoPago:id,nombre,tipo',
        ]);
    }

    private function reglas(?Donacion $donacion = null): array
    {
        // Al crear, donante y monto son obligatorios.
        // Al editar, solo se validan si vienen en la petición.
        $obligatorio = $donacion ? 'sometimes' : 'required';

        return [
            'donante_id' => [
                $obligatorio,
                'integer',
                Rule::exists('donantes', 'id'),
            ],
            'metodo_pago_id' => [
                'nullable',
                'integer',
                Rule::exists('metodos_pago', 'id'),
            ],
            'monto' => [
                $obligatorio,
                'numeric',
                'gt:0',
                'max:9999999999.99',
            ],
            'moneda' => ['sometimes', Rule::in(['HNL', 'USD'])],
            'referencia' => ['nullable', 'string', 'max:255'],
            'solicita_recibo' => ['sometimes', 'boolean'],
            'utm_source' => ['nullable', 'string', 'max:255'],
            'utm_medium' => ['nullable', 'string', 'max:255'],
            'utm_campaign' => ['nullable', 'string', 'max:255'],
        ];
    }

    // GET /api/admin/donaciones/{id}/comprobante
    public function comprobante(Donacion $donacion)
   {
    if (! $donacion->comprobante_ruta || ! Storage::exists($donacion->comprobante_ruta)) {
        return response()->json(['mensaje' => 'Esta donación no tiene comprobante.'], 404);
    }

    return Storage::response($donacion->comprobante_ruta);
}
}