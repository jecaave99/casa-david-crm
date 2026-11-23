<?php

namespace App\Http\Controllers\Api;

use App\Exports\CampanasExport;
use App\Exports\DonacionesExport;
use App\Exports\DonantesExport;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class ExportController extends Controller
{
    public function donaciones(Request $request)
    {
        $datos = $request->validate([
            'desde' => ['nullable', 'date'],
            'hasta' => ['nullable', 'date', 'after_or_equal:desde'],
        ]);

        return Excel::download(
            new DonacionesExport($datos['desde'] ?? null, $datos['hasta'] ?? null),
            'donaciones.xlsx'
        );
    }

    public function donantes()
    {
        return Excel::download(new DonantesExport, 'donantes.xlsx');
    }

    public function campanas()
    {
        return Excel::download(new CampanasExport, 'campanas.xlsx');
    }
}