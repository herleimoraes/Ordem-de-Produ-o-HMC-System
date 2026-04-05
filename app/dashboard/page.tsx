import { 
  Users, 
  ClipboardList, 
  Clock, 
  CheckCircle2,
  TrendingUp
} from 'lucide-react';

export default function DashboardPage() {
  const stats = [
    { name: 'Novos Clientes (Mês)', value: '12', icon: Users, color: 'bg-blue-500' },
    { name: 'Ordens em Aberto', value: '24', icon: ClipboardList, color: 'bg-gray-500' },
    { name: 'Em Produção (No Prazo)', value: '18', icon: TrendingUp, color: 'bg-blue-400' },
    { name: 'Vencem Esta Semana', value: '5', icon: Clock, color: 'bg-yellow-500' },
    { name: 'Finalizadas (Mês)', value: '42', icon: CheckCircle2, color: 'bg-green-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Visão geral do sistema e indicadores de desempenho.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((item) => (
          <div
            key={item.name}
            className="bg-white overflow-hidden shadow rounded-lg"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`p-3 rounded-md ${item.color}`}>
                    <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {item.name}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {item.value}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity or Quick Actions could go here */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Atividades Recentes</h2>
        <div className="space-y-4">
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
            Ordem #1499 finalizada por João Silva
            <span className="ml-auto text-gray-400">Há 2 horas</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
            Novo cliente cadastrado: Empresa ABC Ltda
            <span className="ml-auto text-gray-400">Há 4 horas</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <span className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></span>
            Ordem #1495 alterada para &quot;Em Produção&quot;
            <span className="ml-auto text-gray-400">Há 5 horas</span>
          </div>
        </div>
      </div>
    </div>
  );
}
