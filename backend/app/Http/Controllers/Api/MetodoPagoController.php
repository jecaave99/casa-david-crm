<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MetodoPago;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MetodoPagoController extends Controller
{
    // GET /api/admin/metodos-pago?activo=1&tipo=transferencia&moneda=HNL
    public function index(Request $request)
    {
        $query = MetodoPago::query()->withCount('donaciones');

        if ($request->has('activo')) {
            $query->where('activo', $request->boolean('activo'));
        }

        if ($tipo = $request->query('tipo')) {
            $query->where('tipo', $tipo);
        }

        if ($moneda = $request->query('moneda')) {
            $query->where('moneda', $moneda);
        }

        return $query->orderBy('nombre')
            ->paginate($request->integer('por_pagina', 15));
    }

    // POST /api/admin/metodos-pago
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate($this->reglas());

        $metodo = MetodoPago::create($datos);

        return response()->json($metodo, 201);
    }

    // GET /api/admin/metodos-pago/{id}
    public function show(MetodoPago $metodoPago)
    {
        return $metodoPago->loadCount('donaciones');
    }

    // PUT/PATCH /api/admin/metodos-pago/{id}
    public function update(Request $request, MetodoPago $metodoPago)
    {
        $datos = $request->validate($this->reglas($metodoPago));

        $metodoPago->update($datos);

        return $metodoPago;
    }

    // DELETE /api/admin/metodos-pago/{id}
    public function destroy(MetodoPago $metodoPago): JsonResponse
    {
        // Si ya tiene donaciones, mejor desactivarlo para no perder el historial.
        if ($metodoPago->donaciones()->exists()) {
            return response()->json([
                'mensaje' => 'Este método de pago ya tiene donaciones. Desactívalo (activo = false) en lugar de eliminarlo.',
            ], 409);
        }

        $metodoPago->delete();

        return response()->json(null, 204);
    }

    private function reglas(?MetodoPago $metodo = null): array
    {
        // Al crear, lo básico es obligatorio; al editar, solo si viene.
        $obligatorio = $metodo ? 'sometimes' : 'required';

        return [
            'nombre' => [$obligatorio, 'string', 'max:255'],
            'tipo' => [$obligatorio, Rule::in(['transferencia', 'link_pago'])],
            'moneda' => ['sometimes', Rule::in(['HNL', 'USD'])],
            // Una transferencia necesita datos bancarios; un link de pago necesita la URL.
            'banco' => [$metodo ? 'nullable' : 'required_if:tipo,transferencia', 'nullable', 'string', 'max:255'],
            'numero_cuenta' => [$metodo ? 'nullable' : 'required_if:tipo,transferencia', 'nullable', 'string', 'max:255'],
            'tipo_cuenta' => ['nullable', Rule::in(['ahorro', 'cheques'])],
            'titular' => [$metodo ? 'nullable' : 'required_if:tipo,transferencia', 'nullable', 'string', 'max:255'],
            'instrucciones' => ['nullable', 'string'],
            'url_pago' => [$metodo ? 'nullable' : 'required_if:tipo,link_pago', 'nullable', 'url', 'max:255'],
            'activo' => ['sometimes', 'boolean'],
        ];
    }
}
