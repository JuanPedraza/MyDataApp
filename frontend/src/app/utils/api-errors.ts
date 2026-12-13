/**
 * Utilidades para mostrar errores del API de forma legible al usuario.
 */

/**
 * Extrae el mensaje de error de una respuesta HTTP de FastAPI.
 * - Los HTTPException devuelven `detail` como texto.
 * - Los errores de validación de Pydantic (422) devuelven `detail` como
 *   un arreglo de objetos {loc, msg, type}; los convertimos a una lista legible.
 */
export function mensajeDeError(err: any, mensajePorDefecto: string): string {
  const detail = err?.error?.detail;

  if (typeof detail === 'string' && detail.length > 0) {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const mensajes = detail.map((e: any) => {
      const campo = Array.isArray(e.loc) ? e.loc.filter((p: any) => p !== 'body').join('.') : '';
      const texto = typeof e.msg === 'string'
        ? e.msg.replace(/^Value error, /, '').replace(/String should match pattern.*/i, 'tiene un formato inválido')
        : 'valor inválido';
      return campo ? `${campo}: ${texto}` : texto;
    });
    return mensajes.join('. ');
  }

  if (err?.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo.';
  }

  return mensajePorDefecto;
}
