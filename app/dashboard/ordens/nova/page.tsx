'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Plus, 
  Trash2, 
  Save, 
  ArrowLeft,
  Truck,
  DollarSign,
  Palette,
  Loader2,
  X
} from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface OrderItem {
  id: string;
  quantity: number;
  name: string;
  description: string;
}

export default function NovaOrdemPage() {
  const router = useRouter();
  
  // Section 1: Client
  const [clientSearch, setClientSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Section 2: Order Info
  const [orderNumber, setOrderNumber] = useState('');
  const [expeditionDate, setExpeditionDate] = useState('');

  // Section 3: Items
  const [items, setItems] = useState<OrderItem[]>([
    { id: '1', quantity: 1, name: '', description: '' }
  ]);

  // Section 4: Personalization
  const [hasPersonalization, setHasPersonalization] = useState(false);

  // Section 5: Transport
  const [hasTransport, setHasTransport] = useState(false);
  const [transportType, setTransportType] = useState('fob'); // fob, carrier, pickup
  const [carrierName, setCarrierName] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [transportReleaseDate, setTransportReleaseDate] = useState('');

  // Section 6: Financial
  const [isFinancialReleased, setIsFinancialReleased] = useState(false);
  const [financialReleaseDate, setFinancialReleaseDate] = useState('');

  const [isSaving, setIsSaving] = useState(false);

  // Handlers
  const handleSearchClient = async () => {
    if (clientSearch.length > 2) {
      setIsSearching(true);
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .or(`name.ilike.%${clientSearch}%,document.ilike.%${clientSearch}%`)
        .limit(5);
      
      if (data) {
        setSearchResults(data);
      }
      setIsSearching(false);
    }
  };

  const addItem = () => {
    setItems([...items, { id: Date.now().toString(), quantity: 1, name: '', description: '' }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof OrderItem, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) {
      alert('Por favor, selecione um cliente primeiro.');
      return;
    }

    setIsSaving(true);

    // 1. Insert Order
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert([{
        number: orderNumber,
        client_id: selectedClient.id,
        expedition_date: expeditionDate,
        has_personalization: hasPersonalization,
        has_transport: hasTransport,
        transport_type: hasTransport ? transportType : null,
        carrier_name: hasTransport && transportType === 'carrier' ? carrierName : null,
        vehicle_plate: hasTransport && transportType === 'carrier' ? vehiclePlate : null,
        transport_release_date: hasTransport && transportReleaseDate ? transportReleaseDate : null,
        is_financial_released: isFinancialReleased,
        financial_release_date: isFinancialReleased && financialReleaseDate ? financialReleaseDate : null
      }])
      .select();

    if (orderError) {
      alert('Erro ao salvar ordem: ' + orderError.message);
      setIsSaving(false);
      return;
    }

    const orderId = orderData[0].id;

    // 2. Insert Items
    const itemsToInsert = items.map(item => ({
      order_id: orderId,
      quantity: item.quantity,
      name: item.name,
      description: item.description
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(itemsToInsert);

    setIsSaving(false);

    if (itemsError) {
      alert('Ordem criada, mas houve um erro ao salvar os itens: ' + itemsError.message);
    } else {
      router.push('/dashboard/ordens');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/ordens" className="text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Nova Ordem de Serviço</h1>
            <p className="text-sm text-gray-500">Preencha os dados para criar uma nova OS.</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70"
        >
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {isSaving ? 'Salvando...' : 'Salvar Ordem'}
        </button>
      </div>

      {/* Section 1: Cliente */}
      <section className="bg-white shadow rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold mr-2">1</span>
            Dados do Cliente
          </h2>
        </div>
        <div className="p-6">
          {!selectedClient ? (
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex-1 relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">Buscar Cliente (CPF, CNPJ ou Nome)</label>
                <div className="relative">
                  <input
                    type="text"
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-3 pr-10 py-2 sm:text-sm border-gray-300 rounded-md border"
                    placeholder="Digite para buscar..."
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearchClient())}
                  />
                  <button 
                    type="button"
                    onClick={handleSearchClient}
                    className="absolute inset-y-0 right-0 px-3 flex items-center bg-gray-100 border-l border-gray-300 rounded-r-md hover:bg-gray-200"
                  >
                    {isSearching ? <Loader2 className="w-4 h-4 text-gray-500 animate-spin" /> : <Search className="h-4 w-4 text-gray-500" />}
                  </button>
                </div>
                
                {searchResults.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200">
                    <ul className="max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                      {searchResults.map((client) => (
                        <li
                          key={client.id}
                          className="text-gray-900 cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-50"
                          onClick={() => {
                            setSelectedClient(client);
                            setSearchResults([]);
                            setClientSearch('');
                          }}
                        >
                          <div className="flex flex-col">
                            <span className="font-medium">{client.name}</span>
                            <span className="text-gray-500 text-xs">{client.document}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100 relative">
              <button 
                type="button" 
                onClick={() => setSelectedClient(null)}
                className="absolute top-4 right-4 text-blue-400 hover:text-blue-600"
              >
                <X className="w-5 h-5" />
              </button>
              <h3 className="font-medium text-blue-900">{selectedClient.name}</h3>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-blue-800">
                <div><strong>Documento:</strong> {selectedClient.document}</div>
                <div><strong>E-mail:</strong> {selectedClient.email}</div>
                <div><strong>Telefone:</strong> {selectedClient.phone}</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Dados da Ordem */}
      <section className="bg-white shadow rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold mr-2">2</span>
            Identificação da Ordem
          </h2>
        </div>
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Número do Pedido</label>
            <input
              type="text"
              required
              className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border bg-gray-50"
              placeholder="Ex: 1500"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Data para Expedição</label>
            <input
              type="date"
              required
              className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border"
              value={expeditionDate}
              onChange={(e) => setExpeditionDate(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Section 3: Itens */}
      <section className="bg-white shadow rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold mr-2">3</span>
            Itens de Produção
          </h2>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200"
          >
            <Plus className="w-4 h-4 mr-1" />
            Adicionar Item
          </button>
        </div>
        <div className="p-6 space-y-4">
          {items.map((item, index) => (
            <div key={item.id} className="flex gap-4 items-start p-4 border border-gray-200 rounded-lg bg-gray-50">
              <div className="w-24">
                <label className="block text-xs font-medium text-gray-700 mb-1">Qtd</label>
                <input
                  type="number"
                  min="1"
                  required
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border"
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value))}
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Nome do Item</label>
                <input
                  type="text"
                  required
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border"
                  placeholder="Ex: Camiseta Polo"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Descrição / Observações</label>
                <input
                  type="text"
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border"
                  placeholder="Detalhes do serviço..."
                  value={item.description}
                  onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                />
              </div>
              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="text-red-500 hover:text-red-700 p-2"
                  disabled={items.length === 1}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Personalização */}
      <section className="bg-white shadow rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold mr-2">4</span>
            Detalhes de Personalização
          </h2>
          <div className="flex items-center">
            <span className="mr-3 text-sm font-medium text-gray-900">Ativar Personalização</span>
            <button
              type="button"
              onClick={() => setHasPersonalization(!hasPersonalization)}
              className={`${
                hasPersonalization ? 'bg-blue-600' : 'bg-gray-200'
              } relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
            >
              <span className="sr-only">Use setting</span>
              <span
                aria-hidden="true"
                className={`${
                  hasPersonalization ? 'translate-x-5' : 'translate-x-0'
                } pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200`}
              />
            </button>
          </div>
        </div>
        
        {hasPersonalization ? (
          <div className="p-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition-colors cursor-pointer">
              <Palette className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4 flex text-sm text-gray-600 justify-center">
                <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                  <span>Fazer upload de arquivo</span>
                  <input type="file" className="sr-only" multiple accept="image/*,.pdf" />
                </label>
                <p className="pl-1">ou arraste e solte</p>
              </div>
              <p className="text-xs text-gray-500 mt-2">PNG, JPG, PDF até 10MB</p>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-gray-500 text-sm">
            Ordem sem detalhes de personalização.
          </div>
        )}
      </section>

      {/* Section 5: Transporte */}
      <section className="bg-white shadow rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold mr-2">5</span>
            Transporte
          </h2>
          <div className="flex items-center">
            <span className="mr-3 text-sm font-medium text-gray-900">Definir Transporte</span>
            <button
              type="button"
              onClick={() => setHasTransport(!hasTransport)}
              className={`${
                hasTransport ? 'bg-blue-600' : 'bg-gray-200'
              } relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
            >
              <span
                aria-hidden="true"
                className={`${
                  hasTransport ? 'translate-x-5' : 'translate-x-0'
                } pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200`}
              />
            </button>
          </div>
        </div>

        {hasTransport ? (
          <div className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Transporte</label>
              <div className="grid grid-cols-3 gap-4">
                {['fob', 'carrier', 'pickup'].map((type) => (
                  <div
                    key={type}
                    onClick={() => setTransportType(type)}
                    className={`border rounded-lg p-4 cursor-pointer text-center transition-colors ${
                      transportType === type ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <Truck className={`mx-auto h-6 w-6 mb-2 ${transportType === type ? 'text-blue-500' : 'text-gray-400'}`} />
                    <span className="text-sm font-medium">
                      {type === 'fob' ? 'FOB' : type === 'carrier' ? 'Transportadora' : 'Retirada Cliente'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {transportType === 'carrier' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Transportadora / Motorista</label>
                  <input 
                    type="text" 
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border"
                    value={carrierName}
                    onChange={(e) => setCarrierName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Veículo / Placa</label>
                  <input 
                    type="text" 
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Anexos (Documentos/Fotos)</label>
                  <input type="file" multiple className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                </div>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data de Liberação (Transporte)</label>
              <input 
                type="date" 
                className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border max-w-xs"
                value={transportReleaseDate}
                onChange={(e) => setTransportReleaseDate(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-gray-500 text-sm">
            Sem transporte definido.
          </div>
        )}
      </section>

      {/* Section 6: Financeiro */}
      <section className="bg-white shadow rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900 flex items-center">
            <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold mr-2">6</span>
            Financeiro
          </h2>
          <div className="flex items-center">
            <span className="mr-3 text-sm font-medium text-gray-900">Liberado</span>
            <button
              type="button"
              onClick={() => setIsFinancialReleased(!isFinancialReleased)}
              className={`${
                isFinancialReleased ? 'bg-green-500' : 'bg-gray-200'
              } relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`}
            >
              <span
                aria-hidden="true"
                className={`${
                  isFinancialReleased ? 'translate-x-5' : 'translate-x-0'
                } pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200`}
              />
            </button>
          </div>
        </div>

        {isFinancialReleased ? (
          <div className="p-6 space-y-6">
            <div className="flex items-center p-4 bg-green-50 rounded-lg border border-green-200 text-green-800">
              <DollarSign className="w-5 h-5 mr-2" />
              <span className="font-medium">Financeiro Liberado</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Liberação (NF)</label>
                <input 
                  type="date" 
                  className="focus:ring-blue-500 focus:border-blue-500 block w-full py-2 px-3 sm:text-sm border-gray-300 rounded-md border"
                  value={financialReleaseDate}
                  onChange={(e) => setFinancialReleaseDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Anexar Nota Fiscal (PDF)</label>
                <input type="file" accept=".pdf" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-gray-500 text-sm">
            Financeiro não liberado.
          </div>
        )}
      </section>
    </form>
  );
}
