# Informe de visitas — regla del Pr. David (18-dic-2026)

Cada vez que se pida un informe de estadísticas:

1. Consultar en Hostinger la ventana de **168 horas** (los últimos 7 días):
   `metrics/request-counts?groupBy=country&timeFrameHours=168&limit=100&domain=recursosmisioneros.org`
2. El informe muestra esas 168 horas por país (visitas y países).
3. Para el total acumulado de la página (`data/estadisticas.json`) **no** se suman las 168 horas completas
   si el informe anterior fue hace menos de 7 días, porque se contarían visitas dos veces.
   Solo se suma el tramo nuevo desde la última actualización (`actualizado` en el JSON).
   Hostinger solo ofrece ventanas de 1, 6, 24 y 168 horas; el tramo intermedio se estima con el ritmo de las últimas 24 horas.
