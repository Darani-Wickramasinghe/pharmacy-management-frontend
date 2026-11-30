import { createContext, useCallback, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { Alert, Snackbar } from '@mui/material'

type Severity = 'success' | 'error' | 'info' | 'warning'

interface ToastContextValue {
  notify: (message: string, severity?: Severity) => void
}

const ToastContext = createContext<ToastContextValue>({ notify: () => {} })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{
    open: boolean
    message: string
    severity: Severity
  }>({ open: false, message: '', severity: 'success' })

  const notify = useCallback(
    (message: string, severity: Severity = 'success') =>
      setState({ open: true, message, severity }),
    [],
  )

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={4500}
        onClose={() => setState((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={state.severity}
          variant="filled"
          onClose={() => setState((s) => ({ ...s, open: false }))}
        >
          {state.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext)
}
