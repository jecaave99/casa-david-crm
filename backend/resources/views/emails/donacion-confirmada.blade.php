@extends('emails.layout')

@section('contenido')
    <p style="margin:0 0 16px 0;">Hola, {{ $recibo->donante_nombre }}:</p>

    <h1 style="margin:0 0 16px 0; font-size:24px; line-height:1.3; color:#018fbd;">¡Tu donación fue confirmada!</h1>

    <p style="margin:0 0 16px 0;">Confirmamos que recibimos tu donación. Gracias por ser parte de Amigos de Casa David: tu compromiso nos ayuda a seguir brindando un lugar seguro donde descansar, alimentarse y sentirse acompañados a quienes viajan lejos de casa por atención médica.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
        <tr>
            <td style="background-color:#eaf9f1; border-left:4px solid #78dca6; padding:16px 20px;">
                {{-- Si pidió recibo muestra el número; si no, solo el monto --}}
                @if ($conRecibo)
                    <span style="font-size:13px; color:#5b7080;">Recibo de donación</span><br>
                    <strong style="font-size:20px; color:#1f3a4a;">{{ $recibo->numero }}</strong><br>
                @else
                    <span style="font-size:13px; color:#5b7080;">Monto de tu donación</span><br>
                @endif
                <span style="font-size:15px; color:#1f3a4a;">{{ $recibo->moneda }} {{ number_format($recibo->monto, 2) }}</span>
            </td>
        </tr>
    </table>

    @if ($conRecibo)
        <p style="margin:0 0 16px 0;">Adjuntamos tu recibo en PDF a este correo.</p>
    @endif

    <p style="margin:0 0 24px 0;">Gracias por caminar junto a Casa David y ayudarnos a tener siempre una cama lista para quien la necesite.</p>

    <p style="margin:0;">Con gratitud,<br><strong>Equipo Casa David</strong></p>
@endsection