import { createContext, useContext } from 'react'

// avisar(mensaje, tipo) muestra un aviso; confirmar({...}) pregunta y devuelve true o false
export const ContextoAvisos = createContext({
  avisar: () => {},
  confirmar: () => Promise.resolve(false),
})

export function useAvisos() {
  return useContext(ContextoAvisos)
}
