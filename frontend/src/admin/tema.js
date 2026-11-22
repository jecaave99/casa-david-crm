// Tema del panel: 'claro', 'oscuro' o 'auto' (sigue al sistema operativo).
// Se guarda en localStorage y se aplica como <html data-tema="claro|oscuro">
const CLAVE = 'tema'
const OPCIONES = ['claro', 'oscuro', 'auto']
const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)')

export function temaGuardado() {
  try {
    const valor = localStorage.getItem(CLAVE)
    return OPCIONES.includes(valor) ? valor : 'auto'
  } catch {
    return 'auto'
  }
}

export function aplicarTema(preferencia = temaGuardado()) {
  const oscuro = preferencia === 'oscuro' || (preferencia === 'auto' && sistemaOscuro.matches)
  document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro'
}

export function guardarTema(preferencia) {
  try {
    localStorage.setItem(CLAVE, preferencia)
  } catch {
    // Sin almacenamiento disponible el tema solo dura esta sesión
  }
  aplicarTema(preferencia)
}

// Si el usuario eligió "auto", el panel cambia junto con el sistema
sistemaOscuro.addEventListener('change', () => aplicarTema())
aplicarTema()
