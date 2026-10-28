<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ping', function () {
    return response()->json(['mensaje' => 'Laravel responde desde Docker']);
});
Route::get('/metodos-pago', function () {
    return \Illuminate\Support\Facades\DB::table('metodos_pago')
        ->where('activo', true)
        ->get(['id', 'nombre', 'tipo', 'moneda', 'banco', 'numero_cuenta', 'tipo_cuenta', 'titular', 'instrucciones', 'url_pago']);
});

// Rutas del panel de administración.
// TODO: cuando esté el login, envolver este grupo con ->middleware('auth:sanctum').
Route::prefix('admin')->group(function () {
    Route::apiResource('donantes', \App\Http\Controllers\Api\DonanteController::class);
});

// Métodos de pago del panel (la ruta pública /metodos-pago sigue igual, solo lista los activos).
// TODO: cuando esté el login, envolver con ->middleware('auth:sanctum').
Route::prefix('admin')->group(function () {
    Route::apiResource('metodos-pago', \App\Http\Controllers\Api\MetodoPagoController::class)
        ->parameters(['metodos-pago' => 'metodo_pago']);
});

// Donaciones del panel.
// TODO: cuando esté el login, envolver con ->middleware('auth:sanctum').
Route::prefix('admin')->group(function () {
    Route::apiResource('donaciones', \App\Http\Controllers\Api\DonacionController::class)
        ->parameters(['donaciones' => 'donacion']);
});

// Usuarios administradores del panel.
// TODO: cuando esté el login, envolver con ->middleware('auth:sanctum') y restringir a rol admin.
Route::prefix('admin')->group(function () {
    Route::apiResource('usuarios', \App\Http\Controllers\Api\UsuarioController::class)
        ->parameters(['usuarios' => 'usuario']);
});
Route::prefix('admin')->group(function () {
    Route::get('exportar/donaciones', [\App\Http\Controllers\Api\ExportController::class, 'donaciones']);
    Route::get('exportar/donantes', [\App\Http\Controllers\Api\ExportController::class, 'donantes']);
});