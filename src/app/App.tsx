import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedLayout, PublicOnlyLayout } from '../components/AuthGate'
import { AuthProvider } from '../context/AuthProvider'
import { AuthPage } from '../pages/AuthPage'
import { EditorPage } from '../pages/EditorPage'
import { HomePage } from '../pages/HomePage'
import { PracticePage } from '../pages/PracticePage'

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicOnlyLayout />}>
            <Route path="/" element={<AuthPage />} />
          </Route>
          <Route element={<ProtectedLayout />}>
            <Route path="/home" element={<HomePage />} />
            <Route path="/passages/new" element={<EditorPage />} />
            <Route path="/passages/:passageId/edit" element={<EditorPage />} />
            <Route path="/passages/:passageId/practice" element={<PracticePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
