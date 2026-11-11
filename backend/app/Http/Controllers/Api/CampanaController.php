<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Campana;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CampanaController extends Controller
{
    // GET /api/admin/campanas?activa=1
    // Devuelve cada campaña con sus resultados: donaciones, confirmadas y montos
    public function index(Request $request)
    {
        $query = Campana::query()
            ->withCount([
                'donaciones',
                'donaciones as confirmadas_count' => fn ($q) => $q->where('estado', 'confirmada'),
            ])
            ->withSum('donaciones', 'monto')
            ->withSum(
                ['donaciones as monto_confirmado' => fn ($q) => $q->where('estado', 'confirmada')],
                'monto'
            );

        if ($request->has('activa')) {
            $query->where('activa', $request->boolean('activa'));
        }

        return $query->orderBy('nombre')
            ->paginate($request->integer('por_pagina', 15));
    }

    // POST /api/admin/campanas
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate($this->reglas());

        $campana = Campana::create($datos);

        return response()->json($campana, 201);
    }

    // GET /api/admin/campanas/{id}
    public function show(Campana $campana)
    {
        return $campana->loadCount('donaciones');
    }

    // PUT/PATCH /api/admin/campanas/{id}
    public function update(Request $request, Campana $campana)
    {
        $datos = $request->validate($this->reglas($campana));

        $campana->update($datos);

        return $campana;
    }

    // DELETE /api/admin/campanas/{id}
    public function destroy(Campana $campana): JsonResponse
    {
        // Si ya tiene donaciones, mejor desactivarla para no perder el historial.
        if ($campana->donaciones()->exists()) {
            return response()->json([
                'mensaje' => 'Esta campaña ya tiene donaciones. Desactívala (activa = false) en lugar de eliminarla.',
            ], 409);
        }

        $campana->delete();

        return response()->json(null, 204);
    }

    private function reglas(?Campana $campana = null): array
    {
        $obligatorio = $campana ? 'sometimes' : 'required';

        return [
            'nombre' => [$obligatorio, 'string', 'max:255'],
            'utm_source' => ['nullable', 'string', 'max:255'],
            'utm_medium' => ['nullable', 'string', 'max:255'],
            // El utm_campaign no se puede repetir, porque con él se reconocen las donaciones
            'utm_campaign' => [
                $obligatorio,
                'string',
                'max:255',
                Rule::unique('campanas', 'utm_campaign')->ignore($campana?->id),
            ],
            'activa' => ['sometimes', 'boolean'],
        ];
    }
}