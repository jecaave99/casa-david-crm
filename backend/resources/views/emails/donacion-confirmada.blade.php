<!DOCTYPE html>
<html lang="es">
<body style="font-family: Arial, sans-serif; color: #222;">
    <h2>¡Gracias por tu donación, {{ $recibo->donante_nombre }}!</h2>
    <p>Confirmamos que recibimos tu donación de
        <strong>{{ $recibo->moneda }} {{ number_format($recibo->monto, 2) }}</strong>.</p>
    <p>Tu recibo es el número <strong>{{ $recibo->numero }}</strong>.</p>
    <p>Gracias por apoyar a Casa David.</p>
</body>
</html>