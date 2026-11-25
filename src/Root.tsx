import { useCallback, useState } from 'react'
import App from './App'
import { accountKey, loadSession, signOut as authSignOut, type Session } from './lib/auth'
import { clearExportCache } from './lib/backup'
import { clearStore, deleteAccountDb, selectAccountDb, STORES } from './lib/db'
import { clearSettings, LEGAL_VERSION, loadSettings, saveSettings, selectAccountSettings } from './lib/settings'
import { AppProvider } from './lib/store'
import { Login } from './screens/Login'

function activate(s: Session) {
  const key = accountKey(s.sub)
  selectAccountDb(key)
  selectAccountSettings(key)
  return key
}

/**
 * Raíz: sin sesión muestra el inicio de sesión con Google; con sesión, monta la app
 * con la base de datos y los ajustes de esa cuenta (cada cuenta, sus propios datos).
 */
export function Root() {
  const [session, setSession] = useState<Session | null>(() => {
    const s = loadSession()
    if (s) activate(s)
    return s
  })

  const onSignedIn = useCallback((s: Session) => {
    activate(s)
    // La casilla "tengo 16+ y acepto las políticas" queda registrada en los ajustes de la cuenta.
    const settings = loadSettings()
    saveSettings({
      ...settings,
      onboarded: true,
      ageConfirmed: true,
      legalVersionAccepted: LEGAL_VERSION,
      legalAcceptedAt: Date.now(),
    })
    setSession(s)
  }, [])

  const signOut = useCallback(() => {
    authSignOut()
    setSession(null)
  }, [])

  const deleteAccount = useCallback(async () => {
    for (const s of STORES) await clearStore(s)
    await deleteAccountDb()
    clearSettings()
    await clearExportCache()
    await authSignOut()
    setSession(null)
  }, [])

  if (!session) return <Login onSignedIn={onSignedIn} />
  return (
    <AppProvider key={accountKey(session.sub)} session={session} signOut={signOut} deleteAccount={deleteAccount}>
      <App />
    </AppProvider>
  )
}
