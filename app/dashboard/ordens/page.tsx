'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Search, 
  Plus, 
  FileText, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  List,
  Edit2,
  Eye,
  Loader2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Order {
  id: string;
  number: string;
  expedition_date: string;
  status: 'aberto' | 'producao_prazo' | 'producao_vencendo' | 'finalizado';
  clients: { name: string };
}

export default function OrdensPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('id, number, expedition_date, status, clients(name)')
        .order('created_at', { ascending: false });
      
      if (data) {
        setOrders(data as any);
      }
      setIsLoading(false);
    };

    fetchOrders();
  }, []);

  const filteredOrders = orders.filter(order => {
    const clientName = order.clients?.name || '';
    const matchesSearch = order.number.includes(searchTerm) || clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter ? order.status === activeFilter : true;
    return matchesSearch && matchesFilter;
  });

  const stats = [
    { 
      id: 'aberto', 
      name: 'Em Aberto', 
      count: orders.filter(o => o.status === 'aberto').length, 
      icon: FileText, 
      color: 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200',
      iconColor: 'text-gray-500'
    },
    { 
      id: 'producao_prazo', 
      name: 'Produção (No Prazo)', 
      count: orders.filter(o => o.status === 'producao_prazo').length, 
      icon: Clock, 
      color: 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100',
      iconColor: 'text-blue-500'
    },
    { 
      id: 'producao_vencendo', 
      name: 'Vencem na Semana', 
      count: orders.filter(o => o.status === 'producao_vencendo').length, 
      icon: AlertCircle, 
      color: 'bg-yellow-50 text-yellow-800 border-yellow-200 hover:bg-yellow-100',
      iconColor: 'text-yellow-500'
    },
    { 
      id: 'finalizado', 
      name: 'Finalizadas', 
      count: orders.filter(o => o.status === 'finalizado').length, 
      icon: CheckCircle2, 
      color: 'bg-green-50 text-green-800 border-green-200 hover:bg-green-100',
      iconColor: 'text-green-500'
    },
    { 
      id: 'all', 
      name: 'Total Geral', 
      count: orders.length, 
      icon: List, 
      color: 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100',
      iconColor: 'text-purple-500'
    },
  ];

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'aberto': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">Aberto</span>;
      case 'producao_prazo': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">No Prazo</span>;
      case 'producao_vencendo': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">Vencendo</span>;
      case 'finalizado': return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Finalizado</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ordens de Serviço</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie e acompanhe o status das ordens de produção.
          </p>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((stat) => (
          <button
            key={stat.id}
            onClick={() => setActiveFilter(stat.id === 'all' ? null : stat.id)}
            className={`
              relative flex flex-col p-4 text-left border rounded-xl shadow-sm transition-all duration-200
              ${stat.color}
              ${(activeFilter === stat.id || (stat.id === 'all' && activeFilter === null)) ? 'ring-2 ring-offset-2 ring-blue-500' : ''}
            `}
          >
            <div className="flex items-center justify-between w-full mb-2">
              <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
              <span className="text-2xl font-bold">{stat.count}</span>
            </div>
            <span className="text-sm font-medium">{stat.name}</span>
          </button>
        ))}
      </div>

      {/* Barra de Busca Separada */}
      <div className="bg-white shadow rounded-lg p-4">
        <div className="relative rounded-md shadow-sm max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 border"
            placeholder="Buscar por número ou cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Listagem */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nº Pedido
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data Expedição
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="relative px-6 py-3">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
                    <p className="mt-2 text-sm text-gray-500">Carregando ordens...</p>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    Nenhuma ordem encontrada.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900">#{order.number}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{order.clients?.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {new Date(order.expedition_date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-gray-600 hover:text-blue-900 mr-4" title="Visualizar">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-blue-600 hover:text-blue-900" title="Editar">
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Botão Flutuante (FAB) para Nova Ordem */}
      <Link
        href="/dashboard/ordens/nova"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center justify-center px-5 py-3 border border-transparent shadow-lg text-sm font-medium rounded-full text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-transform hover:scale-105"
      >
        <Plus className="w-5 h-5 mr-2" />
        Nova Ordem
      </Link>
    </div>
  );
}
