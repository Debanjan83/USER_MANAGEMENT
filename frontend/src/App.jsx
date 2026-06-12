import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute  from './components/ProtectedRoute'
import Layout          from './components/Layout'
import Login           from './pages/Login'
import Signup          from './pages/Signup'
import Dashboard       from './pages/Dashboard'
import Users           from './pages/Users'
import Roles           from './pages/Roles'
import Attendance      from './pages/Attendance'
import Tasks           from './pages/Tasks'
import Chat            from './pages/Chat'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login"  element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard"  element={<Dashboard />} />

            <Route path="/attendance" element={
              <ProtectedRoute permission="attendance:mark"><Attendance /></ProtectedRoute>
            } />
            <Route path="/tasks" element={
              <ProtectedRoute permission="task:read"><Tasks /></ProtectedRoute>
            } />
            <Route path="/chat" element={
              <ProtectedRoute permission="chat:access"><Chat /></ProtectedRoute>
            } />
            <Route path="/users" element={
              <ProtectedRoute permission="user:read"><Users /></ProtectedRoute>
            } />
            <Route path="/roles" element={
              <ProtectedRoute permission="role:manage"><Roles /></ProtectedRoute>
            } />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
