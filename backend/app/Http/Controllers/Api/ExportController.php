<?php

namespace App\Http\Controllers\Api;

use App\Exports\DonacionesExport;
use App\Http\Controllers\Controller;
use Maatwebsite\Excel\Facades\Excel;

class ExportController extends Controller
{
    public function donaciones()
    {
        return Excel::download(new DonacionesExport, 'donaciones.xlsx');
    }
}