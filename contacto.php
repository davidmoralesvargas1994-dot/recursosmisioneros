<?php
// Contact form handler for recursosmisioneros.org
// Set the address that receives the messages:
$destino = ''; // e.g. 'contacto@recursosmisioneros.org'

function limpiar($texto) {
  return trim(str_replace(["\r", "\n"], ' ', strip_tags($texto ?? '')));
}

$enviado = false;
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $nombre  = limpiar($_POST['nombre'] ?? '');
  $correo  = filter_var(trim($_POST['correo'] ?? ''), FILTER_VALIDATE_EMAIL);
  $mensaje = trim(strip_tags($_POST['mensaje'] ?? ''));

  if ($nombre === '' || !$correo || $mensaje === '') {
    $error = 'Por favor completa tu nombre, un correo válido y tu mensaje.';
  } elseif ($destino === '') {
    $error = 'El formulario de contacto todavía se está configurando. Inténtalo de nuevo pronto.';
  } else {
    $asunto = 'Mensaje desde recursosmisioneros.org';
    $cuerpo = "Nombre: $nombre\nCorreo: $correo\n\n$mensaje\n";
    $cabeceras = "From: Recursos Misioneros <no-reply@recursosmisioneros.org>\r\nReply-To: $correo\r\nContent-Type: text/plain; charset=UTF-8";
    $enviado = mail($destino, '=?UTF-8?B?' . base64_encode($asunto) . '?=', $cuerpo, $cabeceras);
    if (!$enviado) $error = 'No pudimos enviar tu mensaje. Inténtalo de nuevo más tarde.';
  }
}
?>
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Contacto · Recursos Misioneros</title>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body style="margin:0;font-family:Outfit,system-ui,sans-serif;background:#0d1830;color:#f2f1ea;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box">
<div style="max-width:520px;text-align:center">
<h1 style="font-weight:500;font-size:40px;margin:0"><?php echo $enviado ? '¡Gracias por escribirnos!' : 'Contacto'; ?></h1>
<p style="font-size:18px;line-height:1.6;color:#c9cfc4;font-weight:300">
<?php echo $enviado ? 'Recibimos tu mensaje y te responderemos pronto.' : htmlspecialchars($error ?: 'Usa el formulario de la página de inicio para escribirnos.'); ?>
</p>
<a href="/" style="display:inline-block;margin-top:12px;background:#2b4c9b;color:#fff;text-decoration:none;padding:14px 24px;border-radius:8px;font-weight:500">Volver al inicio</a>
</div>
</body>
</html>
