import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { 
  BarChart3, 
  Package, 
  Plus, 
  Search, 
  FileText, 
  Map,
  Home,
  Wheat
} from 'lucide-react';
import { Lote, MovimentacaoEstoque } from './types/Lote';
import Dashboard from './components/Dashboard';
import LoteCard from './components/LoteCard';
import AddLoteModal from './components/AddLoteModal';
import EditModal from './components/EditModal';
import MovimentacaoModal from './components/MovimentacaoModal';
import BaixaEstoqueModal from './components/BaixaEstoqueModal';
import EditExpedicaoModal from './components/EditExpedicaoModal';
import RelatorioExpedicao from './components/RelatorioExpedicao';
import RelatorioFormacao from './components/RelatorioFormacao';
import MapVisualization from './components/MapVisualization';
import SearchBar from './components/SearchBar';

// Dados iniciais dos lotes
const LOTES_INICIAIS: Lote[] = [
  {
    id: '1',
    codigo: '1BA1250022',
    status: 'MATRIZ',
    volumeProduzido: 575,
    expedido: 0,
    saldo: 575,
    rua: 'RUA 1',
    casa: 'CASA 1',
    cultivar: 'TMG 7262 IPRO',
    categoria: 'S1',
    peneira: '6.0',
    pms: 150.5,
    tipoEmbalagem: 'SACO',
    peso: 752.5,
    pesoTotal: 432687.5,
    dataEntrada: '2024-01-15',
    ultimaMovimentacao: '2024-01-15'
  },
  {
    id: '2',
    codigo: '2BA1250023',
    status: 'MATRIZ',
    volumeProduzido: 420,
    expedido: 150,
    saldo: 270,
    rua: 'RUA 2',
    casa: 'CASA 3',
    cultivar: 'NS 6906 IPRO',
    categoria: 'C1',
    peneira: '6.5',
    pms: 145.2,
    tipoEmbalagem: 'SACO',
    peso: 726,
    pesoTotal: 304920,
    dataEntrada: '2024-01-20',
    ultimaMovimentacao: '2024-02-10'
  },
  {
    id: '3',
    codigo: '3BA1250024',
    status: 'RESERVA',
    volumeProduzido: 800,
    expedido: 300,
    saldo: 500,
    rua: 'RUA 5',
    casa: 'CASA 2',
    cultivar: 'M 5917 IPRO',
    categoria: 'C2',
    peneira: '7.0',
    pms: 160.8,
    tipoEmbalagem: 'BIG_BAG',
    peso: 804,
    pesoTotal: 643200,
    dataEntrada: '2024-02-01',
    ultimaMovimentacao: '2024-02-15'
  }
];

type ViewType = 'dashboard' | 'lotes' | 'relatorios';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [lotes, setLotes] = useState<Lote[]>(LOTES_INICIAIS);
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoEstoque[]>([]);
  
  // Estados dos modais
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showBaixaModal, setShowBaixaModal] = useState(false);
  const [showEditExpedicaoModal, setShowEditExpedicaoModal] = useState(false);
  const [showRelatorioExpedicao, setShowRelatorioExpedicao] = useState(false);
  const [showRelatorioFormacao, setShowRelatorioFormacao] = useState(false);
  const [selectedLote, setSelectedLote] = useState<Lote | null>(null);
  
  // Estados de pesquisa e filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [ruaFilter, setRuaFilter] = useState('');

  // Filtrar lotes baseado na pesquisa e filtros
  const filteredLotes = lotes.filter(lote => {
    const matchesSearch = !searchTerm || 
      lote.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lote.cultivar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lote.categoria?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || lote.status === statusFilter;
    const matchesRua = !ruaFilter || lote.rua === ruaFilter;
    
    return matchesSearch && matchesStatus && matchesRua;
  });

  const handleAddLote = (novoLote: Omit<Lote, 'id'>) => {
    const loteComId: Lote = {
      ...novoLote,
      id: Date.now().toString(),
      ultimaMovimentacao: new Date().toISOString().split('T')[0],
      ultimoUsuarioEdicao: 'Administrador Sistema',
      dataUltimaEdicao: new Date().toISOString()
    };
    setLotes(prev => [...prev, loteComId]);
    
    // Adicionar movimentação de entrada
    const movimentacao: MovimentacaoEstoque = {
      loteId: loteComId.id,
      tipo: 'ENTRADA',
      quantidade: novoLote.volumeProduzido,
      data: new Date().toISOString(),
      observacoes: 'Lote criado no sistema',
      usuario: 'Administrador Sistema'
    };
    setMovimentacoes(prev => [...prev, movimentacao]);
  };

  const handleEditLote = (loteEditado: Lote) => {
    setLotes(prev => prev.map(lote => 
      lote.id === loteEditado.id 
        ? { 
            ...loteEditado, 
            saldo: Math.max(0, loteEditado.volumeProduzido - loteEditado.expedido),
            ultimaMovimentacao: new Date().toISOString().split('T')[0],
            ultimoUsuarioEdicao: 'Administrador Sistema',
            dataUltimaEdicao: new Date().toISOString()
          }
        : lote
    ));
  };

  const handleDeleteLote = (lote: Lote) => {
    setLotes(prev => prev.filter(l => l.id !== lote.id));
    setMovimentacoes(prev => prev.filter(m => m.loteId !== lote.id));
  };

  const handleBaixaEstoque = (loteId: string, quantidade: number, observacoes?: string) => {
    setLotes(prev => prev.map(lote => {
      if (lote.id === loteId) {
        const novoExpedido = lote.expedido + quantidade;
        const novoSaldo = Math.max(0, lote.volumeProduzido - novoExpedido);
        return {
          ...lote,
          expedido: novoExpedido,
          saldo: novoSaldo,
          ultimaMovimentacao: new Date().toISOString().split('T')[0],
          ultimoUsuarioEdicao: 'Administrador Sistema',
          dataUltimaEdicao: new Date().toISOString()
        };
      }
      return lote;
    }));

    // Adicionar movimentação de saída
    const movimentacao: MovimentacaoEstoque = {
      loteId,
      tipo: 'SAIDA',
      quantidade,
      data: new Date().toISOString(),
      observacoes: observacoes || 'Baixa no estoque',
      usuario: 'Administrador Sistema'
    };
    setMovimentacoes(prev => [...prev, movimentacao]);
  };

  const handleEditExpedicao = (loteId: string, novoExpedido: number, usuario: string, observacoes?: string) => {
    setLotes(prev => prev.map(lote => {
      if (lote.id === loteId) {
        const diferencaExpedicao = novoExpedido - lote.expedido;
        const novoSaldo = Math.max(0, lote.volumeProduzido - novoExpedido);
        
        // Adicionar movimentação se houve mudança
        if (diferencaExpedicao !== 0) {
          const movimentacao: MovimentacaoEstoque = {
            loteId,
            tipo: diferencaExpedicao > 0 ? 'SAIDA' : 'ENTRADA',
            quantidade: Math.abs(diferencaExpedicao),
            data: new Date().toISOString(),
            observacoes: observacoes || `Edição de expedição por ${usuario}`,
            usuario: usuario
          };
          setMovimentacoes(prev => [...prev, movimentacao]);
        }
        
        return {
          ...lote,
          expedido: novoExpedido,
          saldo: novoSaldo,
          ultimaMovimentacao: new Date().toISOString().split('T')[0],
          ultimoUsuarioEdicao: usuario,
          dataUltimaEdicao: new Date().toISOString()
        };
      }
      return lote;
    }));
  };

  const openEditModal = (lote: Lote) => {
    setSelectedLote(lote);
    setShowEditModal(true);
  };

  const openHistoryModal = (lote: Lote) => {
    setSelectedLote(lote);
    setShowHistoryModal(true);
  };

  const openBaixaModal = (lote: Lote) => {
    setSelectedLote(lote);
    setShowBaixaModal(true);
  };

  const openEditExpedicaoModal = (lote: Lote) => {
    setSelectedLote(lote);
    setShowEditExpedicaoModal(true);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            lotes={lotes}
            onNavigateToLotes={() => setCurrentView('lotes')}
            onOpenRelatorios={() => setCurrentView('relatorios')}
          />
        );
      
      case 'lotes':
        return (
          <div className="space-y-6">
            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              ruaFilter={ruaFilter}
              onRuaFilterChange={setRuaFilter}
              lotes={lotes}
            />
            
            <MapVisualization
              lotes={filteredLotes}
              searchTerm={searchTerm}
              onEdit={openEditModal}
              onBaixaEstoque={openBaixaModal}
              onViewHistory={openHistoryModal}
              onDelete={handleDeleteLote}
              onEditExpedicao={openEditExpedicaoModal}
              userLevel="ADMINISTRADOR"
              isAuthenticated={true}
            />
            
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-6 border border-gray-200/50">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                    Gerenciamento de Lotes
                  </h2>
                  <p className="text-slate-500 mt-1">
                    {filteredLotes.length} lote(s) encontrado(s)
                  </p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                >
                  <Plus className="w-5 h-5" />
                  Adicionar Lote
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredLotes.map(lote => (
                  <LoteCard
                    key={lote.id}
                    lote={lote}
                    onEdit={openEditModal}
                    onBaixaEstoque={openBaixaModal}
                    onViewHistory={openHistoryModal}
                    onDelete={handleDeleteLote}
                    onEditExpedicao={openEditExpedicaoModal}
                    userLevel="ADMINISTRADOR"
                    isAuthenticated={true}
                  />
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'relatorios':
        return (
          <div className="space-y-6">
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-gray-200/50">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-lg">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                    Central de Relatórios
                  </h2>
                  <p className="text-slate-500 text-lg mt-1">Gere relatórios detalhados em PDF</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                  onClick={() => setShowRelatorioExpedicao(true)}
                  className="p-8 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200 rounded-2xl hover:from-orange-100 hover:to-red-100 hover:border-orange-300 transition-all duration-300 text-left group hover:shadow-xl transform hover:-translate-y-2"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-orange-900">Relatório de Expedição</h3>
                  </div>
                  <p className="text-orange-700 mb-4">
                    Relatório detalhado das expedições realizadas por período, incluindo análise por cultivar e movimentações.
                  </p>
                  <div className="text-sm text-orange-600 font-semibold">
                    ✓ Expedições por cultivar • ✓ Detalhamento por data • ✓ Estatísticas completas
                  </div>
                </button>

                <button
                  onClick={() => setShowRelatorioFormacao(true)}
                  className="p-8 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl hover:from-green-100 hover:to-emerald-100 hover:border-green-300 transition-all duration-300 text-left group hover:shadow-xl transform hover:-translate-y-2"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                      <Plus className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-green-900">Relatório de Formação</h3>
                  </div>
                  <p className="text-green-700 mb-4">
                    Relatório dos lotes formados no período, com análise de produção por cultivar e estatísticas de entrada.
                  </p>
                  <div className="text-sm text-green-600 font-semibold">
                    ✓ Lotes formados • ✓ Produção por dia • ✓ Análise por cultivar
                  </div>
                </button>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-lg shadow-xl border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            
            {/* Logo */}
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 rounded-2xl shadow-lg transform hover:scale-105 transition-all duration-300" style={{ background: 'linear-gradient(135deg, #00A249, #00C853)' }}>
                <Wheat className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                  Controle de Lotes
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Soja Semente
                </p>
              </div>
            </div>

            {/* Navigation - Desktop */}
            <nav className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 font-semibold ${
                  currentView === 'dashboard'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Home className="w-4 h-4" />
                Dashboard
              </button>
              
              <button
                onClick={() => setCurrentView('lotes')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 font-semibold ${
                  currentView === 'lotes'
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Package className="w-4 h-4" />
                Lotes + Mapa
              </button>
              
              <button
                onClick={() => setCurrentView('relatorios')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 font-semibold ${
                  currentView === 'relatorios'
                    ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                Relatórios
              </button>
            </nav>

            {/* Navigation - Mobile */}
            <div className="md:hidden">
              <select
                value={currentView}
                onChange={(e) => setCurrentView(e.target.value as ViewType)}
                className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm font-semibold"
              >
                <option value="dashboard">Dashboard</option>
                <option value="lotes">Lotes + Mapa</option>
                <option value="relatorios">Relatórios</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {renderContent()}
      </main>

      {/* Modals */}
      <AddLoteModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddLote}
      />

      <EditModal
        lote={selectedLote}
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedLote(null);
        }}
        onSave={handleEditLote}
      />

      <MovimentacaoModal
        lote={selectedLote}
        isOpen={showHistoryModal}
        onClose={() => {
          setShowHistoryModal(false);
          setSelectedLote(null);
        }}
        movimentacoes={movimentacoes}
      />

      <BaixaEstoqueModal
        lote={selectedLote}
        isOpen={showBaixaModal}
        onClose={() => {
          setShowBaixaModal(false);
          setSelectedLote(null);
        }}
        onBaixaEstoque={handleBaixaEstoque}
      />

      <EditExpedicaoModal
        lote={selectedLote}
        isOpen={showEditExpedicaoModal}
        onClose={() => {
          setShowEditExpedicaoModal(false);
          setSelectedLote(null);
        }}
        onSave={handleEditExpedicao}
      />

      <RelatorioExpedicao
        isOpen={showRelatorioExpedicao}
        onClose={() => setShowRelatorioExpedicao(false)}
        lotes={lotes}
        movimentacoes={movimentacoes}
      />

      <RelatorioFormacao
        isOpen={showRelatorioFormacao}
        onClose={() => setShowRelatorioFormacao(false)}
        lotes={lotes}
        movimentacoes={movimentacoes}
      />
    </div>
  );
}

export default App;