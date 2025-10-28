import { NavLink } from 'react-router-dom';
import {
  Home,
  Users,
  Calendar,
  FileText,
  Settings,
  X,
  ChevronLeft,
  UserCircle,
  UsersRound,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../../contexts/AuthContext'; // ← AÑADIR

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  badge?: number;
  roles?: string[]; // ← AÑADIR roles permitidos
}

const navItems: NavItem[] = [
  { to: '/', icon: Home, label: 'Dashboard' },
  { to: '/pacientes', icon: Users, label: 'Pacientes' },
  {
    to: '/usuarios',
    icon: UsersRound,
    label: 'Usuarios',
    roles: ['ADMIN'] // ← Solo ADMIN puede ver esto
  },
  { to: '/perfil', icon: UserCircle, label: 'Mi Perfil' },
  { to: '/citas', icon: Calendar, label: 'Citas', badge: 3 },
  { to: '/reportes', icon: FileText, label: 'Reportes' },
  { to: '/configuracion', icon: Settings, label: 'Configuración' },
];

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user } = useAuth(); // ← Obtener usuario actual

  const getInitials = (nombres: string, apellidos: string) => {
    return `${nombres.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
  };

  // Filtrar items según el rol del usuario
  const filteredNavItems = navItems.filter((item) => {
    // Si el item no tiene roles definidos, mostrarlo a todos
    if (!item.roles) return true;

    // Si tiene roles, verificar si el usuario actual tiene uno de esos roles
    return user && item.roles.includes(user.role);
  });

  return (
    <>
      {/* Backdrop para móvil */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-50 transition-transform duration-300 ease-in-out',
          'w-64 lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">CS</span>
            </div>
            <span className="font-semibold text-gray-900">Menú</span>
          </div>

          {/* Botón cerrar en móvil */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="h-5 w-5 text-gray-600" />
          </button>

          {/* Botón colapsar en desktop (opcional, para futuro) */}
          <button
            className="hidden lg:block p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Colapsar menú"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* Navigation - Usar filteredNavItems en lugar de navItems */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {filteredNavItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => {
                // Cerrar sidebar en móvil al hacer clic
                if (window.innerWidth < 1024) {
                  onClose();
                }
              }}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={clsx(
                      'h-5 w-5',
                      isActive ? 'text-primary-600' : 'text-gray-500'
                    )}
                  />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-red-500 text-white rounded-full">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="px-4 py-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 rounded-lg">
            <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-primary-600 font-semibold text-sm">
                {user && getInitials(user.nombres, user.apellidos)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.nombres} {user?.apellidos}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};