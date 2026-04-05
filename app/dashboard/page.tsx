'use client';

import { useState, useEffect } from 'react';
import { 
  Users, 
  ClipboardList, 
  Clock, 
  CheckCircle2,
  TrendingUp,
  Loader2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function DashboardPage() {
  const [statsData, setStatsData] = useState({
    clients: 0,
    aberto: 0,
    producao_prazo: 0,
    producao_vencendo: 0,
    finalizado: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      setIsLoading(true);
      
      // Fetch total clients
      const { count: clientsCount } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true });
        
      // Fetch orders to calculate statuses
      const { data: orders } = await supabase
        .from('orders')
        .select('status');
        
      let aberto = 0, prazo = 0, vencendo = 0, finalizado = 0;
      
      orders?.forEach(o => {
        if (o.status === 'aberto') aberto++;
        if (o.status === 'producao_prazo') prazo++;
        if (o.status === 'producao_vencendo') vencendo++;
        if (o.status === 'finalizado') finalizado++;
      });

      setStatsData({
        clients: clientsCount || 0,
        aberto,
        producao_prazo: prazo,
        producao_vencendo: vencendo,
        finalizado
      });
      
      setIsLoading(false);
    }
    
    fetchStats();
  }, []);

  const stats = [
    { name: 'Total de Clientes', value: statsData.clients, icon: Users, color: 'bg-blue-500' },
    { name: 'Ordens em Aberto', value: statsData.aberto, icon: ClipboardList, color: 'bg-gray-500' },
    { name: 'Em Produção (No Prazo)', value: statsData.producao_prazo, icon: TrendingUp, color: 'bg-blue-400' },
    { name: 'Vencem Esta Semana', value: statsData.producao_vencendo, icon: Clock, color: 'bg-yellow-500' },
    { name: 'Finalizadas', value: statsData.finalizado, icon: CheckCircle2, color: 'bg-green-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Visão geral do sistema e indicadores de desempenho.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : (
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
      )}

      {/* Recent Activity or Quick Actions could go here */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Atividades Recentes</h2>
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            As atividades recentes serão integradas com o banco de dados em breve.
          </p>
        </div>
      </div>
    </div>
  );
}
