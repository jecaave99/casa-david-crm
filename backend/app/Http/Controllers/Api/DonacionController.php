<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donacion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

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

    // POST /api/admin/donaciones  (registro manual; queda en estado pendiente)
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'utm_source' => 'nullable|string',
            'utm_medium' => 'nullable|string',
            'utm_campaign' => 'nullable|string',
            'utm_term' => 'nullable|string',
            'utm_content' => 'nullable|string',]);

        $donacion = Donacion::create([
            'monto' => $request->monto,
            'donante_id' => $request->donante_id,
            'utm_source'   => $request->input('utm_source'),
            'utm_medium'   => $request->input('utm_medium'),
            'utm_campaign' => $request->input('utm_campaign'),
            'utm_term'     => $request->input('utm_term'),
            'utm_content'  => $request->input('utm_content'),
        ]);

        return response()->json(['message' => 'Donación registrada exitosamente', 'data' => $donacion], 201);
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

    private function conRelaciones(Donacion $donacion): Donacion
    {
        return $donacion->load([
            'donante:id,nombre,correo',
            'metodoPago:id,nombre,tipo',
        ]);
    }

    private function reglas(?Donacion $donacion = null): array
    {
        // Al crear, donante y monto son obligatorios; al editar, solo si vienen.
        $obligatorio = $donacion ? 'sometimes' : 'required';

        return [
            'donante_id' => [$obligatorio, 'integer', Rule::exists('donantes', 'id')],
            'metodo_pago_id' => ['nullable', 'integer', Rule::exists('metodos_pago', 'id')],
            'monto' => [$obligatorio, 'numeric', 'gt:0', 'max:9999999999.99'],
            'moneda' => ['sometimes', Rule::in(['HNL', 'USD'])],
            'referencia' => ['nullable', 'string', 'max:255'],
            'solicita_recibo' => ['sometimes', 'boolean'],
            'utm_source' => ['nullable', 'string', 'max:255'],
            'utm_medium' => ['nullable', 'string', 'max:255'],
            'utm_campaign' => ['nullable', 'string', 'max:255'],
        ];
    }
}
