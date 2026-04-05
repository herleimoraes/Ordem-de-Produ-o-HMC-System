'use client';

import { useState } from 'react';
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
  Eye
} from 'lucide-react';

interface Order {
  id: number;
  number: string;
  clientName: string;
  expeditionDate: string;
  status: 'aberto' | 'producao_prazo' | 'producao_vencendo' | 'finalizado';
}

const mockOrders: Order[] = [
  { id: 1, number: '1500', clientName: 'Empresa ABC Ltda', expeditionDate: '2026-04-10', status: 'aberto' },
  { id: 2, number: '1501', clientName: 'João da Silva', expeditionDate: '2026-04-15', status: 'producao_prazo' },
  { id: 3, number: '1502', clientName: 'Maria Oliveira', expeditionDate: '2026-04-06', status: 'producao_vencendo' },
  { id: 4, number: '1499', clientName: 'Tech Solutions', expeditionDate: '2026-04-01', status: 'finalizado' },
];

export default function OrdensPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const filteredOrders = mockOrders.filter(order => {
    const matchesSearch = order.number.includes(searchTerm) || order.clientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter ? order.status === activeFilter : true;
    return matchesSearch && matchesFilter;
  });

  const stats = [
    { 
      id: 'aberto', 
      name: 'Em Aberto', 
      count: mockOrders.filter(o => o.status === 'aberto').length, 
      icon: FileText, 
      color: 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200',
      iconColor: 'text-gray-500'
    },
    { 
      id: 'producao_prazo', 
      name: 'Produção (No Prazo)', 
      count: mockOrders.filter(o => o.status === 'producao_prazo').length, 
      icon: Clock, 
      color: 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100',
      iconColor: 'text-blue-500'
    },
    { 
      id: 'producao_vencendo', 
      name: 'Vencem na Semana', 
      count: mockOrders.filter(o => o.status === 'producao_vencendo').length, 
      icon: AlertCircle, 
      color: 'bg-yellow-50 text-yellow-800 border-yellow-200 hover:bg-yellow-100',
      iconColor: 'text-yellow-500'
    },
    { 
      id: 'finalizado', 
      name: 'Finalizadas', 
      count: mockOrders.filter(o => o.status === 'finalizado').length, 
      icon: CheckCircle2, 
      color: 'bg-green-50 text-green-800 border-green-200 hover:bg-green-100',
      iconColor: 'text-green-500'
    },
    { 
      id: 'all', 
      name: 'Total Geral', 
      count: mockOrders.length, 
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
        <div className="mt-4 sm:mt-0">
          <Link
            href="/dashboard/ordens/nova"
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Ordem
          </Link>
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

      {/* List */}
      <div className="bg-white shadow rounded-lg">
        <div className="p-4 border-b border-gray-200">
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
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-bold text-gray-900">#{order.number}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{order.clientName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {new Date(order.expeditionDate).toLocaleDateString('pt-BR')}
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
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    Nenhuma ordem encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
