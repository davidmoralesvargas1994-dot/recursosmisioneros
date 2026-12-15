<?php
// Contact form handler for recursosmisioneros.org
// "Correo" messages are emailed here; "WhatsApp" opens a chat with the number below.
$destino  = 'davidmoralesvargas1994@gmail.com';
$whatsapp = '573204202079';

function limpiar($texto) {
  return trim(str_replace(["\r", "\n"], ' ', strip_tags($texto ?? '')));
}

$json = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
$enviado = false;
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $nombre  = mb_substr(limpiar($_POST['nombre'] ?? ''), 0, 80);
  $via     = ($_POST['via'] ?? 'correo') === 'whatsapp' ? 'whatsapp' : 'correo';
  $correo  = filter_var(trim($_POST['correo'] ?? ''), FILTER_VALIDATE_EMAIL);
  $mensaje = mb_substr(trim(strip_tags($_POST['mensaje'] ?? '')), 0, 2000);

  if (trim($_POST['sitio'] ?? '') !== '') {
    $enviado = true;                       // honeypot filled: a bot; pretend success, send nothing
  } elseif ($via === 'whatsapp') {         // only without JavaScript: send the visitor to the chat
    if ($nombre !== '' && $mensaje !== '') {
      header('Location: https://wa.me/' . $whatsapp . '?text=' . rawurlencode("Hola, soy $nombre. $mensaje"));
      exit;
    }
    $error = 'Por favor escribe tu nombre y tu mensaje.';
  } elseif ($nombre === '' || !$correo || $mensaje === '') {
    $error = 'Por favor escribe tu nombre, un correo válido y tu mensaje.';
  } else {
    $asunto = 'Nuevo mensaje de ' . $nombre . ' · recursosmisioneros.org';
    $cuerpo = "Nombre: $nombre\nCorreo: $correo\n\nMensaje:\n$mensaje\n\n— Enviado desde el formulario de contacto de recursosmisioneros.org\n";
    $cabeceras = "From: Recursos Misioneros <no-reply@recursosmisioneros.org>\r\nReply-To: $correo\r\nContent-Type: text/plain; charset=UTF-8";
    $enviado = mail($destino, '=?UTF-8?B?' . base64_encode($asunto) . '?=', $cuerpo, $cabeceras);
    if (!$enviado) $error = 'No pudimos enviar tu mensaje. Inténtalo de nuevo más tarde o escríbenos por WhatsApp.';
  }

  if ($json) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => $enviado, 'error' => $error], JSON_UNESCAPED_UNICODE);
    exit;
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
<a href="/#contacto" style="display:inline-block;margin-top:12px;background:#F5C518;color:#0d1830;text-decoration:none;padding:14px 24px;border-radius:999px;font-weight:600">Volver al inicio</a>
</div>
</body>
</html>
