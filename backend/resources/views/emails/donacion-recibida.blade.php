@extends('emails.layout')

@section('contenido')
    <p style="margin:0 0 16px 0;">Hola, {{ $donacion->donante->nombre }}:</p>

    <h1 style="margin:0 0 16px 0; font-size:24px; line-height:1.3; color:#018fbd;">¡Gracias por tu donación a Casa David!</h1>

    <p style="margin:0 0 16px 0;">Recibimos tu solicitud y la estamos revisando.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
        <tr>
            <td style="background-color:#eaf9f1; border-left:4px solid #78dca6; padding:16px 20px;">
                <span style="font-size:13px; color:#5b7080;">Monto de tu donación</span><br>
                <strong style="font-size:20px; color:#1f3a4a;">{{ $donacion->moneda }} {{ number_format($donacion->monto, 2) }}</strong>
            </td>
        </tr>
    </table>

    @if ($donacion->solicita_recibo)
        <p style="margin:0 0 24px 0;">Cuando confirmemos tu donación te enviaremos otro correo con tu recibo.</p>
    @else
        <p style="margin:0 0 24px 0;">Cuando confirmemos tu donación te avisaremos con otro correo.</p>
    @endif

    <p style="margin:0;">Con gratitud,<br><strong>Equipo Casa David</strong></p>
@endsection