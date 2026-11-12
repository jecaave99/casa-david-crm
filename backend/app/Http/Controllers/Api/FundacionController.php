<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Fundacion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FundacionController extends Controller
{
    /**
     * Consultar los datos de la fundación.
     */
    public function show(): JsonResponse
    {
        $fundacion = Fundacion::find(1);

        if (! $fundacion) {
            return response()->json([
                'message' => 'No se encontró la información de la fundación.',
            ], 404);
        }

        return response()->json($fundacion);
    }

    /**
     * Actualizar los datos de la fundación.
     */
    public function update(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'nombre_legal' => ['required', 'string', 'max:255'],
            'rtn' => ['required', 'string', 'max:255'],
            'domicilio' => ['nullable', 'string', 'max:255'],
            'telefono' => ['nullable', 'string', 'max:255'],
            'correo' => ['nullable', 'email', 'max:255'],
            'firmante_nombre' => ['nullable', 'string', 'max:255'],
            'firmante_cargo' => ['nullable', 'string', 'max:255'],
            'numero_autorizacion_sar' => ['nullable', 'string', 'max:255'],
        ]);

        $fundacion = Fundacion::find(1);

        if (! $fundacion) {
            return response()->json([
                'message' => 'No se encontró la información de la fundación.',
            ], 404);
        }

        $fundacion->update($datos);

        return response()->json([
            'message' => 'Información de la fundación actualizada correctamente.',
            'fundacion' => $fundacion->fresh(),
        ]);
    }
}