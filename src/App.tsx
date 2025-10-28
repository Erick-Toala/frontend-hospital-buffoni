// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './guards/ProtectedRoute';
import { PublicRoute } from './guards/PublicRoute';
import { AdminRoute } from './guards/AdminRoute';
import { MainLayout } from './components/layout';
import { Dashboard } from './pages/Dashboard';
import { NotFound } from './pages/NotFound';
import { Login } from './pages/auth/Login';
import { PatientsRouter } from './pages/patients/PatientsRouter';
import { UsersRouter } from './pages/users/UsersRouter';
import { Profile } from './pages/profile/Profile';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />

        <Routes>
          {/* Rutas públicas */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* Rutas protegidas */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/pacientes/*"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <PatientsRouter />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/usuarios/*"
            element={
              <ProtectedRoute>
                <AdminRoute>
                  <MainLayout>
                    <UsersRouter />
                  </MainLayout>
                </AdminRoute>
              </ProtectedRoute>
            }
          />

          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Profile />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/citas"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Módulo de Citas
                    </h2>
                    <p className="text-gray-600">Próximamente disponible</p>
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/reportes"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Módulo de Reportes
                    </h2>
                    <p className="text-gray-600">Próximamente disponible</p>
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/configuracion"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      Configuración
                    </h2>
                    <p className="text-gray-600">Próximamente disponible</p>
                  </div>
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;