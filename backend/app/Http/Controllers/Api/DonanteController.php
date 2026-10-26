<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donante;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DonanteController extends Controller
{
    // GET /api/admin/donantes?buscar=ana&tipo_persona=empresa&pais=Honduras&por_pagina=15
    public function index(Request $request)
    {
        $query = Donante::query()->withCount('donaciones');

        if ($buscar = $request->query('buscar')) {
            $query->where(function ($q) use ($buscar) {
                $q->where('nombre', 'like', "%{$buscar}%")
                    ->orWhere('correo', 'like', "%{$buscar}%")
                    ->orWhere('telefono', 'like', "%{$buscar}%");
            });
        }

        if ($tipo = $request->query('tipo_persona')) {
            $query->where('tipo_persona', $tipo);
        }

        if ($pais = $request->query('pais')) {
            $query->where('pais', $pais);
        }

        return $query->orderBy('nombre')
            ->paginate($request->integer('por_pagina', 15));
    }

    // POST /api/admin/donantes
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate($this->reglas());

        $donante = Donante::create($datos);

        return response()->json($donante, 201);
    }

    // GET /api/admin/donantes/{id}  (incluye su historial de donaciones)
    public function show(Donante $donante)
    {
        return $donante->load([
            'donaciones' => fn ($q) => $q->latest(),
        ]);
    }

    // PUT/PATCH /api/admin/donantes/{id}
    public function update(Request $request, Donante $donante)
    {
        $datos = $request->validate($this->reglas($donante));

        $donante->update($datos);

        return $donante;
    }

    // DELETE /api/admin/donantes/{id}
    public function destroy(Donante $donante): JsonResponse
    {
        if ($donante->donaciones()->exists()) {
            return response()->json([
                'mensaje' => 'No se puede eliminar un donante que tiene donaciones registradas.',
            ], 409);
        }

        $donante->delete();

        return response()->json(null, 204);
    }

    private function reglas(?Donante $donante = null): array
    {
        // Al crear los campos clave son obligatorios; al editar, solo si vienen.
        $obligatorio = $donante ? 'sometimes' : 'required';

        return [
            'tipo_persona' => ['sometimes', Rule::in(['particular', 'empresa'])],
            'nombre' => [$obligatorio, 'string', 'max:255'],
            'tipo_documento' => ['nullable', 'string', 'max:255'],
            'numero_documento' => ['nullable', 'string', 'max:255'],
            'correo' => [
                $obligatorio,
                'email',
                'max:255',
                Rule::unique('donantes', 'correo')->ignore($donante?->id),
            ],
            'telefono' => ['nullable', 'string', 'max:255'],
            'direccion' => ['nullable', 'string', 'max:255'],
            'ciudad' => ['nullable', 'string', 'max:255'],
            'pais' => ['sometimes', 'string', 'max:255'],
            'idioma' => ['sometimes', Rule::in(['en', 'es'])],
            'notas' => ['nullable', 'string'],
        ];
    }
}
