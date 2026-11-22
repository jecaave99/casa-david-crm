<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CasaDavidSeeder extends Seeder
{
    public function run(): void
    {
        $ahora = now();

        DB::table('fundacion')->insert([
            'nombre_legal' => 'Fundación Casa David Harms',
            'rtn' => '08019014628675',
            'domicilio' => 'Barrio La Granja, Avenida San Jorge, Casa #2801',
            'telefono' => '+504 2225-2059',
            'correo' => 'info@casadavid.org',
            'created_at' => $ahora,
            'updated_at' => $ahora,
        ]);

        $titular = 'Fundación Casa David Harms';

        $cuentas = [
            ['Transferencia Ficohsa', 'Banco Ficohsa', '0-0-6720838', null],
            ['Transferencia BAC', 'BAC', '727496251', null],
            ['Transferencia Banco Atlántida', 'Banco Atlántida', '010120473011', null],
            ['Transferencia Banpaís', 'Banpaís', '21-599-001967-6', null],
            ['Transferencia BAC (cheques)', 'BAC', '730283771', 'cheques'],
        ];

        foreach ($cuentas as [$nombre, $banco, $numero, $tipoCuenta]) {
            DB::table('metodos_pago')->insert([
                'nombre' => $nombre,
                'tipo' => 'transferencia',
                'moneda' => 'HNL',
                'banco' => $banco,
                'numero_cuenta' => $numero,
                'tipo_cuenta' => $tipoCuenta,
                'titular' => $titular,
                'activo' => true,
                'created_at' => $ahora,
                'updated_at' => $ahora,
            ]);
        }

        DB::table('metodos_pago')->insert([
            'nombre' => 'Link de pago XpressPago (BAC)',
            'tipo' => 'link_pago',
            'moneda' => 'HNL',
            'url_pago' => 'https://casadavid.xpresspago.com',
            'activo' => true,
            'created_at' => $ahora,
            'updated_at' => $ahora,
        ]);
    }
}