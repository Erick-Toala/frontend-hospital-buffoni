import { PageHeader } from '../components/layout';
import { Card } from '../components/common';
import { Users, Calendar, FileText, TrendingUp } from 'lucide-react';

export const Dashboard = () => {
  const stats = [
    {
      icon: Users,
      label: 'Total Pacientes',
      value: '1,234',
      change: '+12%',
      changeType: 'positive' as const,
    },
    {
      icon: Calendar,
      label: 'Citas Hoy',
      value: '23',
      change: '+5%',
      changeType: 'positive' as const,
    },
    {
      icon: FileText,
      label: 'Reportes',
      value: '89',
      change: '-3%',
      changeType: 'negative' as const,
    },
    {
      icon: TrendingUp,
      label: 'Satisfacción',
      value: '95%',
      change: '+2%',
      changeType: 'positive' as const,
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Bienvenido al sistema de gestión del Centro de Salud"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p
                  className={`text-sm mt-1 ${
                    stat.changeType === 'positive'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {stat.change} vs mes anterior
                </p>
              </div>
              <div className="p-3 bg-primary-50 rounded-lg">
                <stat.icon className="h-6 w-6 text-primary-600" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Actividad Reciente">
          <div className="space-y-3">
            <p className="text-gray-600 text-sm">
              Aquí se mostrarán las actividades recientes del sistema...
            </p>
          </div>
        </Card>

        <Card title="Próximas Citas">
          <div className="space-y-3">
            <p className="text-gray-600 text-sm">
              Aquí se mostrarán las próximas citas programadas...
            </p>
          </div>
        </Card>
      </div>
    </>
  );
};