<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ping', function () {
    return response()->json(['mensaje' => 'Laravel responde desde Docker']);
});
// Login del panel y recepción pública de donaciones (la landing).
Route::post('/login', [\App\Http\Controllers\Api\AuthController::class, 'login'])->middleware('throttle:5,1');
Route::post('/logout', [\App\Http\Controllers\Api\AuthController::class, 'logout'])->middleware('auth:sanctum');
Route::post('/donaciones', [\App\Http\Controllers\Api\DonacionPublicaController::class, 'store'])->middleware('throttle:10,1');

Route::get('/metodos-pago', function () {
    return \Illuminate\Support\Facades\DB::table('metodos_pago')
        ->where('activo', true)
        ->get(['id', 'nombre', 'tipo', 'moneda', 'banco', 'numero_cuenta', 'tipo_cuenta', 'titular', 'instrucciones', 'url_pago']);
});

// Rutas del panel de administración.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource('donantes', \App\Http\Controllers\Api\DonanteController::class);
});

// Métodos de pago del panel (la ruta pública /metodos-pago sigue igual, solo lista los activos).
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource('metodos-pago', \App\Http\Controllers\Api\MetodoPagoController::class)
        ->parameters(['metodos-pago' => 'metodo_pago']);
});

// Donaciones del panel.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource('donaciones', \App\Http\Controllers\Api\DonacionController::class)
        ->parameters(['donaciones' => 'donacion']);
});

// Usuarios administradores del panel.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource('usuarios', \App\Http\Controllers\Api\UsuarioController::class)
        ->parameters(['usuarios' => 'usuario']);
});
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::get('exportar/donaciones', [\App\Http\Controllers\Api\ExportController::class, 'donaciones']);
    Route::get('exportar/donantes', [\App\Http\Controllers\Api\ExportController::class, 'donantes']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::patch('/donaciones/{id}/estado', [\App\Http\Controllers\Api\DonacionController::class, 'cambiarEstado']);

});

// Campañas del panel (con resultados por utm_campaign).
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource('campanas', \App\Http\Controllers\Api\CampanaController::class)
        ->parameters(['campanas' => 'campana']);
});