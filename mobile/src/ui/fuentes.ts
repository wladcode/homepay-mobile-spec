/**
 * Estado "fuentes listas" (research R2). Lo fija app/_layout.tsx antes de dibujar cualquier
 * pantalla; lo leen Texto e Icono. Si las fuentes fallan, la app sigue con la fuente del sistema.
 */
let listas = false;

export const marcarFuentes = (ok: boolean): void => {
  listas = ok;
};

export const fuentesListas = (): boolean => listas;
