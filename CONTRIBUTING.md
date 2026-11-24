# Colaborar en MelodiX

1. Actualiza `main` y crea una rama: `git switch -c feature/nombre-del-cambio`.
2. Mantén cada cambio centrado en un módulo o problema concreto.
3. Ejecuta las comprobaciones y actualiza la documentación si cambia el comportamiento.
4. Envía un pull request con el problema, la solución y los resultados de las pruebas.

## Frontend

Desde `frontend/`, ejecuta `npm ci`, `npm run dev` y `npm run build`. Comprueba navegación, teclado y pantallas pequeñas al modificar la interfaz. No incluyas `node_modules/`, `dist/` ni secretos.

Los ejemplos de `frontend/src/lessons.js` deben ser programas completos válidos y comprobarse con el intérprete Java. Las salidas educativas deben identificarse como referencias, sin presentarlas como ejecuciones reales del navegador.

## Intérprete

Usa JDK 21 y Maven. Conserva la gramática y la lógica original al integrar la web; documenta las adaptaciones técnicas de entrada, salida o HTTP. No sustituyas Java por una simulación en JavaScript.

`test.mix` contiene errores intencionales y termina en el primero. Prueba cada error por separado y conserva los archivos compilados en `target/`.
