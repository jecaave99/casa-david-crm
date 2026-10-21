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
