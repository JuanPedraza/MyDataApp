export function mensajeDeError(error: any): string {
  if (!error) return 'Ocurrió un error inesperado.';

  // Sin conexión con el backend
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo.';
  }

  const detail = error?.error?.detail;

  // detail puede ser string o lista de errores de validación (422)
  if (typeof detail === 'string') {
    return detail;
  }

  if (Array.isArray(detail) && detail.length > 0) {
    const primero = detail[0];
    const loc = Array.isArray(primero?.loc) ? primero.loc.filter((x: any) => x !== 'body').join('.') : '';
    const msg = primero?.msg || 'Datos inválidos';
    return loc ? `${loc}: ${msg}` : msg;
  }

  if (error.status === 401) return 'Usuario o contraseña incorrectos.';
  if (error.status === 403) return 'No tienes permisos para esta acción.';
  if (error.status === 429) return 'Demasiados intentos. Intenta más tarde.';

  return error?.message || 'Ocurrió un error inesperado.';
}