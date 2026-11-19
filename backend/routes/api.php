<?php

use Illuminate\Http\Request;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\UsuarioController;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ping', function () {
    return response()->json([
        'mensaje' => 'Laravel responde desde Docker'
    ]);
});

// Login del panel y recepción pública de donaciones.
Route::post(
    '/login',
    [\App\Http\Controllers\Api\AuthController::class, 'login']
)->middleware('throttle:login');

Route::post(
    '/login',
    [\App\Http\Controllers\Api\AuthController::class, 'login']
)->middleware('throttle:5,1');

Route::post(
    '/logout',
    [\App\Http\Controllers\Api\AuthController::class, 'logout']
)->middleware('auth:sanctum');

Route::post(
    '/donaciones',
    [\App\Http\Controllers\Api\DonacionPublicaController::class, 'store']
)->middleware('throttle:10,1');

// Consulta pública de métodos de pago activos.
Route::get('/metodos-pago', function () {
    return \Illuminate\Support\Facades\DB::table('metodos_pago')
        ->where('activo', true)
        ->get([
            'id',
            'nombre',
            'tipo',
            'moneda',
            'banco',
            'numero_cuenta',
            'tipo_cuenta',
            'titular',
            'instrucciones',
            'url_pago'
        ]);
});

// Rutas del panel de administración: donantes.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource(
        'donantes',
        \App\Http\Controllers\Api\DonanteController::class
    );
});

// Métodos de pago del panel.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource(
        'metodos-pago',
        \App\Http\Controllers\Api\MetodoPagoController::class
    )->parameters([
        'metodos-pago' => 'metodo_pago'
    ]);
});

// Donaciones del panel.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::get(
        'donaciones/{donacion}/comprobante',
        [\App\Http\Controllers\Api\DonacionController::class, 'comprobante'] // Ruta para obtener el comprobante de una donación  
    );
    Route::apiResource(
        'donaciones',
        \App\Http\Controllers\Api\DonacionController::class
    )->parameters([
        'donaciones' => 'donacion'
    ]);

});

// Usuarios administradores del panel.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource(
        'usuarios',
        \App\Http\Controllers\Api\UsuarioController::class
    )->parameters([
        'usuarios' => 'usuario'
    ]);
});

// Exportaciones del panel.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::get(
        'exportar/donaciones',
        [\App\Http\Controllers\Api\ExportController::class, 'donaciones']
    );

    Route::get(
        'exportar/donantes',
        [\App\Http\Controllers\Api\ExportController::class, 'donantes']
    );
});

// Confirmar o rechazar donaciones.
Route::middleware('auth:sanctum')->group(function () {
    Route::patch(
        '/donaciones/{id}/estado',
        [\App\Http\Controllers\Api\DonacionController::class, 'cambiarEstado']
    );
});

// Campañas del panel.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::apiResource(
        'campanas',
        \App\Http\Controllers\Api\CampanaController::class
    )->parameters([
        'campanas' => 'campana'
    ]);
});

// Datos de la fundación.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::get(
        'fundacion',
        [\App\Http\Controllers\Api\FundacionController::class, 'show']
    );

    Route::put(
        'fundacion',
        [\App\Http\Controllers\Api\FundacionController::class, 'update']
    );
});

// Recibos de donaciones del panel administrativo.
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::get(
        'recibos',
        [\App\Http\Controllers\Api\ReciboController::class, 'index']
    );

    Route::post(
        'recibos/{id}/generar',
        [\App\Http\Controllers\Api\ReciboController::class, 'generar']
    );

    Route::get(
        'recibos/{id}/descargar',
        [\App\Http\Controllers\Api\ReciboController::class, 'descargar']
    );
    // Rutas protegidas para cualquier usuario autenticado
    Route::middleware('auth:sanctum')->group(function () {
        // Módulo exclusivo para Administradores
        Route::middleware('rol:admin')->prefix('admin')->group(function () {
            Route::apiResource('usuarios', UsuarioController::class);
        });
    });
});