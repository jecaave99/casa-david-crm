<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Recibo {{ $recibo->numero }}</title>
    <style>
        @page {
            margin: 35px;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            color: #243247;
            font-size: 11px;
        }

        .encabezado {
            text-align: center;
            border-bottom: 3px solid #174a78;
            padding-bottom: 15px;
            margin-bottom: 22px;
        }

        .fundacion {
            font-size: 20px;
            font-weight: bold;
            color: #174a78;
        }

        .subtitulo {
            color: #526579;
            margin-top: 5px;
        }

        .titulo {
            text-align: center;
            color: #174a78;
            font-size: 19px;
            font-weight: bold;
            margin: 20px 0;
        }

        .numero {
            text-align: center;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }

        .seccion {
            background: #eaf1f8;
            color: #174a78;
            padding: 8px;
            font-weight: bold;
            margin-top: 15px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        td {
            padding: 9px 7px;
            border-bottom: 1px solid #dce3ea;
            vertical-align: top;
        }

        .etiqueta {
            width: 32%;
            font-weight: bold;
        }

        .monto {
            text-align: center;
            border: 2px solid #174a78;
            padding: 15px;
            margin-top: 20px;
        }

        .cantidad {
            font-size: 23px;
            color: #174a78;
            font-weight: bold;
        }

        .letras {
            margin-top: 8px;
            font-size: 11px;
        }

        .firma {
            margin-top: 65px;
            text-align: center;
        }

        .linea {
            border-top: 1px solid #526579;
            width: 55%;
            margin: 0 auto 8px;
        }

        .pie {
            margin-top: 35px;
            border-top: 1px solid #dce3ea;
            padding-top: 10px;
            text-align: center;
            font-size: 9px;
            color: #526579;
        }
    </style>
</head>
<body>

    <div class="encabezado">
        <div class="fundacion">{{ $recibo->fundacion_nombre }}</div>

        @if($recibo->fundacion_rtn)
            <div class="subtitulo">
                RTN: {{ $recibo->fundacion_rtn }}
            </div>
        @endif

        @if($recibo->fundacion_domicilio)
            <div class="subtitulo">
                {{ $recibo->fundacion_domicilio }}
            </div>
        @endif

        @if($recibo->fundacion_telefono)
            <div class="subtitulo">
                Teléfono: {{ $recibo->fundacion_telefono }}
            </div>
        @endif

        @if($recibo->fundacion_correo)
            <div class="subtitulo">
                {{ $recibo->fundacion_correo }}
            </div>
        @endif
    </div>

    <div class="titulo">RECIBO DE DONACIÓN</div>

    <div class="numero">
        N.º {{ $recibo->numero }}
    </div>

    <div class="seccion">DATOS DEL COMPROBANTE</div>

    <table>
        <tr>
            <td class="etiqueta">Fecha de emisión:</td>
            <td>{{ $recibo->fecha_emision->format('d/m/Y') }}</td>
        </tr>
        <tr>
            <td class="etiqueta">Descripción:</td>
            <td>{{ $recibo->descripcion }}</td>
        </tr>
    </table>

    <div class="seccion">DATOS DEL DONANTE</div>

    <table>
        <tr>
            <td class="etiqueta">Nombre:</td>
            <td>{{ $recibo->donante_nombre }}</td>
        </tr>
        <tr>
            <td class="etiqueta">Tipo de persona:</td>
            <td>{{ ucfirst($recibo->donante_tipo_persona ?? 'No especificado') }}</td>
        </tr>
        <tr>
            <td class="etiqueta">Correo:</td>
            <td>{{ $recibo->donante_correo ?? 'No proporcionado' }}</td>
        </tr>
        <tr>
            <td class="etiqueta">Documento:</td>
            <td>
                @if($recibo->documento_numero)
                    {{ $recibo->documento_tipo }}:
                    {{ $recibo->documento_numero }}
                @else
                    Documento no proporcionado
                @endif
            </td>
        </tr>
    </table>

    <div class="monto">
        <div>MONTO DE LA DONACIÓN</div>

        <div class="cantidad">
            {{ $recibo->moneda }}
            {{ number_format((float) $recibo->monto, 2, '.', ',') }}
        </div>

        <div class="letras">
            <strong>En letras:</strong>
            {{ ucfirst($recibo->monto_en_letras) }}
        </div>
    </div>

    @if($recibo->numero_autorizacion_sar)
        <div class="seccion">INFORMACIÓN ADICIONAL</div>
        <table>
            <tr>
                <td class="etiqueta">Autorización SAR:</td>
                <td>{{ $recibo->numero_autorizacion_sar }}</td>
            </tr>
        </table>
    @endif

    <div class="firma">
        <div class="linea"></div>

        @if($recibo->firmante_nombre)
            <strong>{{ $recibo->firmante_nombre }}</strong><br>
        @endif

        {{ $recibo->firmante_cargo ?? 'Representante de la fundación' }}
    </div>

    <div class="pie">
        Documento generado electrónicamente por
        {{ $recibo->fundacion_nombre }}.<br>
        Número de recibo: {{ $recibo->numero }}
    </div>

</body>
</html>