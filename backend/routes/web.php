<?php

use Illuminate\Support\Facades\Route;

// La app de React (landing y panel) se compila a public/ y su index.html se
// guarda en resources/views/spa.html. Cualquier ruta que no sea /api la sirve React.
Route::get('/{ruta?}', function () {
    $archivo = resource_path('views/spa.html');
    abort_unless(file_exists($archivo), 404);

    return response(file_get_contents($archivo))
        ->header('Content-Type', 'text/html');
})->where('ruta', '^(?!api).*$');