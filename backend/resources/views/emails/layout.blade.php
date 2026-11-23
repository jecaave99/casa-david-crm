<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Casa David Honduras</title>
</head>
<body style="margin:0; padding:0; background-color:#ecedee; font-family:Arial, Helvetica, sans-serif; color:#1f3a4a;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ecedee;">
    <tr>
        <td align="center" style="padding:32px 16px;">
            <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:600px; background-color:#ffffff; border-radius:8px; overflow:hidden;">
                <tr>
                    <td style="height:6px; background-color:#78dca6; font-size:0; line-height:0;">&nbsp;</td>
                </tr>
                <tr>
                    <td align="center" style="padding:32px 40px 8px 40px;">
                        <img src="{{ $message->embed(resource_path('images/logo.jpg')) }}" alt="Casa David Honduras" width="160" style="display:block; width:160px; height:auto; border:0;">
                    </td>
                </tr>
                <tr>
                    <td style="padding:8px 40px 36px 40px; font-size:16px; line-height:1.6; color:#1f3a4a;">
                        @yield('contenido')
                    </td>
                </tr>
                <tr>
                    <td align="center" style="background-color:#018fbd; padding:24px 40px; color:#ffffff; font-size:13px; line-height:1.7;">
                        <strong style="font-size:15px;">Fundación Casa David Harms</strong><br>
                        Barrio La Granja, Avenida San Jorge, Casa #2801<br>
                        Tel. +504 2225-2059 &middot;
                        <a href="mailto:info@casadavid.org" style="color:#ffffff; text-decoration:underline;">info@casadavid.org</a>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
</body>
</html>