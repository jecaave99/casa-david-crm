<?php

namespace App\Services;

use App\Models\Donacion;
use App\Models\Fundacion;
use App\Models\Recibo;
use NumberFormatter;
use RuntimeException;

class ReciboService
{
    /**
     * Crear el recibo de una donación confirmada.
     * Debe ejecutarse dentro de una transacción de base de datos.
     */
    public function crear(Donacion $donacion): Recibo
    {
        // Evitar generar más de un recibo para la misma donación.
        $reciboExistente = Recibo::where('donacion_id', $donacion->id)->first();

        if ($reciboExistente) {
            return $reciboExistente;
        }

        if ($donacion->estado !== 'confirmada') {
            throw new RuntimeException(
                'Solo se pueden generar recibos para donaciones confirmadas.'
            );
        }

        $donante = $donacion->donante;

        if (! $donante) {
            throw new RuntimeException(
                'No se encontró el donante asociado a la donación.'
            );
        }

        // Bloquear el registro de la fundación para evitar números repetidos.
        $fundacion = Fundacion::query()
            ->lockForUpdate()
            ->find(1);

        if (! $fundacion) {
            throw new RuntimeException(
                'No se encontró la información de la fundación.'
            );
        }

        $fecha = now();
        $anio = (int) $fecha->year;

        // Obtener la siguiente secuencia del año actual.
        $ultimaSecuencia = Recibo::where('anio', $anio)->max('secuencia');
        $secuencia = ((int) $ultimaSecuencia) + 1;

        $numero = sprintf('CDH-%d-%06d', $anio, $secuencia);

        // Preparar el documento del donante.
        $tipoDocumento = $donante->tipo_documento;
        $numeroDocumento = $donante->numero_documento;

        $etiquetaDocumento = match ($tipoDocumento) {
            'rtn' => 'RTN',
            'identidad' => 'Identidad',
            'pasaporte' => 'Pasaporte',
            'otro' => 'Otro documento',
            default => null,
        };

        // Convertir el monto a letras, incluyendo los centavos.
        $montoEnLetras = $this->convertirMontoEnLetras(
            $donacion->monto,
            $donacion->moneda
        );

        return Recibo::create([
            'donacion_id' => $donacion->id,
            'numero' => $numero,
            'fecha_emision' => $fecha->toDateString(),
            'tipo' => 'comprobante',
            'monto_en_letras' => $montoEnLetras,

            'anio' => $anio,
            'secuencia' => $secuencia,

            // Datos históricos del donante.
            'donante_nombre' => $donante->nombre,
            'donante_tipo_persona' => $donante->tipo_persona,
            'donante_correo' => $donante->correo,
            'documento_tipo' => $etiquetaDocumento,
            'documento_numero' => $numeroDocumento,

            // Datos de la donación.
            'descripcion' => 'Donación a Fundación Casa David Harms',
            'monto' => $donacion->monto,
            'moneda' => $donacion->moneda,

            // Datos históricos de la fundación.
            'fundacion_nombre' => $fundacion->nombre_legal,
            'fundacion_rtn' => $fundacion->rtn,
            'fundacion_domicilio' => $fundacion->domicilio,
            'fundacion_telefono' => $fundacion->telefono,
            'fundacion_correo' => $fundacion->correo,
            'firmante_nombre' => $fundacion->firmante_nombre,
            'firmante_cargo' => $fundacion->firmante_cargo,
            'numero_autorizacion_sar' => $fundacion->numero_autorizacion_sar,

            'ruta_pdf' => null,
            'correo_enviado_en' => null,
        ]);
    }

    /**
     * Convertir un monto HNL o USD a letras.
     */
    private function convertirMontoEnLetras(
        string|float|int $monto,
        string $moneda
    ): string {
        if (! extension_loaded('intl')) {
            throw new RuntimeException(
                'La extensión intl de PHP es necesaria para convertir montos a letras.'
            );
        }

        $centavosTotales = (int) round(((float) $monto) * 100);

        $unidades = intdiv($centavosTotales, 100);
        $centavos = $centavosTotales % 100;

        $formatter = new NumberFormatter('es_HN', NumberFormatter::SPELLOUT);
        $cantidadEnLetras = $formatter->format($unidades);

        if ($cantidadEnLetras === false) {
            throw new RuntimeException(
                'No fue posible convertir el monto a letras.'
            );
        }

        // Ajustar "uno" al género masculino de lempira y dólar.
        $cantidadEnLetras = preg_replace(
            '/uno$/u',
            'un',
            $cantidadEnLetras
        );

        $nombreMoneda = match ($moneda) {
            'HNL' => $unidades === 1 ? 'lempira' : 'lempiras',
            'USD' => $unidades === 1
                ? 'dólar estadounidense'
                : 'dólares estadounidenses',
            default => throw new RuntimeException(
                'La moneda de la donación no es válida.'
            ),
        };

        return sprintf(
            '%s %s con %02d/100',
            $cantidadEnLetras,
            $nombreMoneda,
            $centavos
        );
    }
}

