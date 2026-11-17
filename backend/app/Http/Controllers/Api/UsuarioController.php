<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UsuarioController extends Controller
{
    // Roles permitidos. Confirmar con el equipo del login y ajustar aquí si hace falta.
    private const ROLES = ['admin', 'marketing'];

    // GET /api/admin/usuarios?buscar=ana&rol=admin
    public function index(Request $request)
    {
        $query = User::query()->select('id', 'name', 'email', 'rol', 'created_at');

        if ($buscar = $request->query('buscar')) {
            $query->where(function ($q) use ($buscar) {
                $q->where('name', 'like', "%{$buscar}%")
                    ->orWhere('email', 'like', "%{$buscar}%");
            });
        }

        if ($rol = $request->query('rol')) {
            $query->where('rol', $rol);
        }

        return $query->orderBy('name')
            ->paginate($request->integer('por_pagina', 15));
    }

    // POST /api/admin/usuarios
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate($this->reglas());

        $usuario = new User();
        $usuario->forceFill([
            'name' => $datos['name'],
            'email' => $datos['email'],
            'password' => Hash::make($datos['password']),
            'rol' => $datos['rol'],
        ])->save();

        return response()->json($this->publico($usuario), 201);
    }
    

    // GET /api/admin/usuarios/{id}
    public function show(User $usuario)
    {
        return $this->publico($usuario);
    }

    // PUT/PATCH /api/admin/usuarios/{id}
    public function update(Request $request, User $usuario)
    {
        $datos = $request->validate($this->reglas($usuario));

        // No dejar sin administradores al sistema.
        if (isset($datos['rol']) && $datos['rol'] !== 'admin' && $this->esUltimoAdmin($usuario)) {
            return response()->json([
                'mensaje' => 'No se puede cambiar el rol del último administrador.',
            ], 409);
        }

        if (isset($datos['password'])) {
            $datos['password'] = Hash::make($datos['password']);
        }

        $usuario->forceFill($datos)->save();

        return $this->publico($usuario);
    }

    // DELETE /api/admin/usuarios/{id}
    public function destroy(Request $request, User $usuario): JsonResponse
    {
        if ($request->user()?->id === $usuario->id) {
            return response()->json([
                'mensaje' => 'No puedes eliminar tu propio usuario.',
            ], 409);
        }

        if ($this->esUltimoAdmin($usuario)) {
            return response()->json([
                'mensaje' => 'No se puede eliminar al último administrador.',
            ], 409);
        }

        // Cerrar sus sesiones (tokens de Sanctum) antes de borrarlo.
        if (method_exists($usuario, 'tokens')) {
            $usuario->tokens()->delete();
        }
        if ($request->user()->id === $usuario->id) {
        return response()->json([
            'mensaje' => 'No puedes eliminar tu propio usuario activo.'
        ], 422);
    }

    $usuario->delete();

    return response()->json(['mensaje' => 'Usuario eliminado correctamente.']);

        $usuario->delete();

        return response()->json(null, 204);
    }

    private function esUltimoAdmin(User $usuario): bool
    {
        return $usuario->rol === 'admin'
            && User::where('rol', 'admin')->count() <= 1;
    }

    // Solo los datos que se pueden mostrar; nunca la contraseña.
    private function publico(User $usuario): array
    {
        return $usuario->only(['id', 'name', 'email', 'rol', 'created_at', 'updated_at']);
    }

    private function reglas(?User $usuario = null): array
    {
        // Al crear todo es obligatorio; al editar, solo si viene.
        $obligatorio = $usuario ? 'sometimes' : 'required';

        return [
            'name' => [$obligatorio, 'string', 'max:255'],
            'email' => [
                $obligatorio,
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($usuario?->id),
            ],
            'password' => [$obligatorio, Password::min(8)],
            'rol' => [$obligatorio, Rule::in(self::ROLES)],
        ];
    }
}
