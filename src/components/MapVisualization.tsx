import React from 'react';
import { Lote } from '../types/Lote';
import { Package, MapPin, Calendar, User, TrendingUp, TrendingDown, X, Edit, History, Trash2, Save, Info } from 'lucide-react';
import toast from 'react-hot-toast';

interface MapVisualizationProps {
  lotes: Lote[];
  searchTerm?: string;
  selectedLotes?: string[];
  onEdit?: (lote: Lote) => void;
  onBaixaEstoque?: (lote: Lote) => void;
  onViewHistory?: (lote: Lote) => void;
  onDelete?: (lote: Lote) => void;
  onEditExpedicao?: (lote: Lote) => void;
  userLevel?: string;
  isAuthenticated?: boolean;
}

const MapVisualization: React.FC<MapVisualizationProps> = ({ 
  lotes, 
  searchTerm = '', 
  selectedLotes = [],
  onEdit,
  onBaixaEstoque,
  onViewHistory,
  onDelete,
  onEditExpedicao,
  userLevel,
  isAuthenticated = false
}) => {
  const [selectedLote, setSelectedLote] = React.useState<Lote | null>(null);
  const [hoveredLote, setHoveredLote] = React.useState<Lote | null>(null);
  const [mousePosition, setMousePosition] = React.useState({ x: 0, y: 0 });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'MATRIZ': return 'bg-green-400';
      case 'RESERVA': return 'bg-blue-400';
      case 'CONDENADO': return 'bg-red-400';
      default: return 'bg-gray-400';
    }
  };

  const getLoteByLocation = (rua: string, casa: string) => {
    return lotes.find(lote => lote.rua === rua && lote.casa === casa);
  };

  const isLoteHighlighted = (lote: Lote) => {
    // Destacar se estiver na pesquisa atual ou nos lotes selecionados
    const matchesSearch = searchTerm && (
      lote.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
           lote.cultivar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           lote.categoria?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const isSelected = selectedLotes.includes(lote.codigo);
    
    return matchesSearch || isSelected;
  };

  const shouldShowLote = (lote: Lote) => {
    // Se não há pesquisa nem seleções, mostrar todos
    if (!searchTerm && selectedLotes.length === 0) return true;
    
    // Se há pesquisa, mostrar apenas os que correspondem
    if (searchTerm) {
      return lote.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
             lote.cultivar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
             lote.categoria?.toLowerCase().includes(searchTerm.toLowerCase());
    }
    
    // Se há seleções mas não pesquisa, mostrar apenas os selecionados
    return selectedLotes.includes(lote.codigo);
  };

  const handleDelete = (lote: Lote) => {
    if (window.confirm(`Tem certeza que deseja excluir o lote ${lote.codigo}?\n\nEsta ação não pode ser desfeita.`)) {
      onDelete?.(lote);
      setSelectedLote(null);
    }
  };

  const handleSaveEditions = () => {
    toast.success('Edições salvas com sucesso!');
    setSelectedLote(null);
  };

  const handleExit = () => {
    setSelectedLote(null);
  };

  const handleMouseEnter = (lote: Lote, event: React.MouseEvent) => {
    setHoveredLote(lote);
    setMousePosition({ x: event.clientX, y: event.clientY });
  };

  const handleMouseLeave = () => {
    setHoveredLote(null);
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (hoveredLote) {
      setMousePosition({ x: event.clientX, y: event.clientY });
    }
  };

  const canEdit = isAuthenticated && (userLevel === 'ADMINISTRADOR' || userLevel === 'USUARIO');
  const canDelete = isAuthenticated && (userLevel === 'ADMINISTRADOR' || userLevel === 'USUARIO');
  const canView = isAuthenticated;

  const renderLoteCell = (rua: string, casa: string) => {
    const lote = getLoteByLocation(rua, casa);
    if (!lote || !shouldShowLote(lote)) {
      // Renderizar célula vazia se o lote não deve ser mostrado
      return (
        <div
          key={`${rua}-${casa}-empty`}
          className="border border-gray-300 p-1 sm:p-2 text-center text-xs min-h-[60px] sm:min-h-[80px] flex flex-col justify-center bg-gray-100 text-gray-400 cursor-pointer hover:bg-gray-200 transition-colors"
        >
          <div className="font-bold text-xs">{rua}</div>
          <div>{casa}</div>
          <div className="text-[9px] sm:text-[10px] mt-1">Vazio</div>
        </div>
      );
    }

    const isHighlighted = isLoteHighlighted(lote);
    const baseClasses = `${getStatusColor(lote.status)} border border-gray-600 p-1 sm:p-2 text-center text-xs font-medium text-white min-h-[60px] sm:min-h-[80px] flex flex-col justify-center transition-all duration-300`;
    const highlightClasses = isHighlighted
      ? 'ring-4 ring-yellow-400 ring-opacity-75 shadow-lg transform scale-110 z-10 relative animate-pulse'
      : '';

    return (
      <div
        key={`${rua}-${casa}`}
        className={`${baseClasses} ${highlightClasses} cursor-pointer hover:opacity-80 transition-all`}
        onClick={() => setSelectedLote(lote)}
        onMouseEnter={(e) => handleMouseEnter(lote, e)}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
      >
        <div className="font-bold text-xs">{rua}</div>
        <div>{casa}</div>
        <div className="text-[9px] sm:text-[10px] mt-1">{lote.codigo}</div>
        <div className="text-[9px] sm:text-[10px]">Saldo: {lote.saldo}</div>
        {isHighlighted && (
          <div className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-3 h-3 sm:w-4 sm:h-4 bg-yellow-400 rounded-full flex items-center justify-center">
            <span className="text-xs">⭐</span>
          </div>
        )}
      </div>
    );
  };

  // Função para renderizar uma quadra completa
  const renderQuadra = (quadraNum: number, ruaInicial: number) => {
    const ruas = [];
    for (let i = 0; i < 2; i++) {
      const ruaNum = ruaInicial + i;
      const ruaName = `RUA ${ruaNum}`;
      
      ruas.push(
        <div key={ruaName} className="flex items-center gap-2 sm:gap-4">
          <div className="w-16 sm:w-20 text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 p-1.5 sm:p-2 rounded-lg text-center shadow-sm">
            {ruaName}
          </div>
          <div className="grid grid-cols-5 gap-1 sm:gap-2 flex-1">
            {Array.from({ length: 5 }, (_, casaIndex) => {
              const casaName = `CASA ${casaIndex + 1}`;
              return renderLoteCell(ruaName, casaName);
            })}
          </div>
        </div>
      );
    }
    
    return (
      <div key={`quadra-${quadraNum}`}>
        <h4 className="text-base sm:text-lg font-bold text-slate-800 mb-4 sm:mb-6 bg-gradient-to-r from-slate-100 to-gray-100 p-2 sm:p-3 rounded-xl border border-slate-200 shadow-sm">
          Quadra {quadraNum}
        </h4>
        <div className="space-y-3 sm:space-y-5">
          {ruas}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 border border-gray-200/50 hover:shadow-3xl transition-all duration-300">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            Mapa de Localização dos Lotes
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">Visualização espacial dos lotes na câmara fria</p>
        </div>
        {(searchTerm || selectedLotes.length > 0) && (
          <div className="text-xs sm:text-sm text-blue-700 bg-gradient-to-r from-blue-50 to-indigo-50 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl font-semibold border border-blue-200 shadow-md">
            {searchTerm ? `Pesquisando: "${searchTerm}"` : `${selectedLotes.length} lote(s) selecionado(s)`}
          </div>
        )}
      </div>
      
      {/* Legenda */}
      <div className="flex flex-wrap gap-3 sm:gap-6 mb-6 sm:mb-8 justify-center bg-gradient-to-r from-slate-50 to-gray-50 p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-inner">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 sm:w-5 sm:h-5 bg-green-400 rounded-lg shadow-md"></div>
          <span className="text-xs sm:text-sm font-semibold text-slate-700">Matriz</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 sm:w-5 sm:h-5 bg-blue-400 rounded-lg shadow-md"></div>
          <span className="text-xs sm:text-sm font-semibold text-slate-700">Reserva</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 sm:w-5 sm:h-5 bg-red-400 rounded-lg shadow-md"></div>
          <span className="text-xs sm:text-sm font-semibold text-slate-700">Condenado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 sm:w-5 sm:h-5 bg-gray-200 rounded-lg shadow-md opacity-60"></div>
          <span className="text-xs sm:text-sm font-semibold text-slate-700">Vazio</span>
        </div>
      </div>

      <div className="space-y-6 sm:space-y-8 lg:space-y-10 max-h-[500px] sm:max-h-[600px] lg:max-h-[700px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
        {/* Renderizar quadras com 2 ruas cada */}
        {Array.from({ length: 38 }, (_, quadraIndex) => {
          const quadraNum = quadraIndex + 1;
          const ruaInicial = quadraIndex * 2 + 1;
          return renderQuadra(quadraNum, ruaInicial);
        })}
      </div>

      {/* Tooltip de Preview */}
      {hoveredLote && (
        <div
          className="fixed z-[60] pointer-events-none inset-0 flex items-center justify-center"
        >
          <div className="bg-white/98 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200/50 p-4 max-w-sm animate-in fade-in-0 zoom-in-95 duration-200">
            {/* Cabeçalho do Tooltip */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-600" />
                <h4 className="font-bold text-gray-900">{hoveredLote.codigo}</h4>
              </div>
              <span className={`inline-flex px-2 py-1 rounded-lg text-xs font-semibold border ${
                hoveredLote.status === 'MATRIZ' ? 'bg-green-100 text-green-800 border-green-200' :
                hoveredLote.status === 'RESERVA' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                'bg-red-100 text-red-800 border-red-200'
              }`}>
                {hoveredLote.status}
              </span>
            </div>

            {/* Informações Principais */}
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Package className="w-3 h-3 text-gray-500" />
                <span className="text-gray-600 font-medium">Cultivar:</span>
                <span className="text-gray-900 font-semibold truncate">{hoveredLote.cultivar}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-gray-500" />
                <span className="text-gray-600 font-medium">Localização:</span>
                <span className="text-gray-900 font-semibold">{hoveredLote.rua} - {hoveredLote.casa}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-600 font-medium">Categoria:</span>
                <span className="text-gray-900 font-semibold">{hoveredLote.categoria}</span>
              </div>

              {hoveredLote.peneira && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 font-medium">Peneira:</span>
                  <span className="text-gray-900 font-semibold">{hoveredLote.peneira}</span>
                </div>
              )}

              {hoveredLote.pms && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 font-medium">PMS:</span>
                  <span className="text-gray-900 font-semibold">{hoveredLote.pms}g</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Calendar className="w-3 h-3 text-gray-500" />
                <span className="text-gray-600 font-medium">Data Entrada:</span>
                <span className="text-gray-900 font-semibold">{hoveredLote.dataEntrada}</span>
              </div>

              {hoveredLote.tipoEmbalagem && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 font-medium">Embalagem:</span>
                  <span className="text-gray-900 font-semibold">
                    {hoveredLote.tipoEmbalagem === 'SACO' ? 'Saco' : 'Big Bag'}
                  </span>
                </div>
              )}

              {hoveredLote.pesoTotal && (
                <div className="flex items-center gap-2">
                  <span className="text-gray-600 font-medium">Peso Total:</span>
                  <span className="text-gray-900 font-semibold">{hoveredLote.pesoTotal.toLocaleString()} kg</span>
                </div>
              )}
            </div>

            {/* Quantidades */}
            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-200">
              <div className="text-center">
                <div className="text-sm font-bold text-blue-700">{hoveredLote.volumeProduzido.toLocaleString()}</div>
                <div className="text-xs text-blue-600">Produzido</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-orange-700 flex items-center justify-center gap-1">
                  <TrendingDown className="w-3 h-3" />
                  {hoveredLote.expedido.toLocaleString()}
                </div>
                <div className="text-xs text-orange-600">Expedido</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-green-700 flex items-center justify-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {hoveredLote.saldo.toLocaleString()}
                </div>
                <div className="text-xs text-green-600">Saldo</div>
              </div>
            </div>

            {/* Progresso de Expedição */}
            {hoveredLote.expedido > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Progresso</span>
                  <span>{((hoveredLote.expedido / hoveredLote.volumeProduzido) * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(hoveredLote.expedido / hoveredLote.volumeProduzido) * 100}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Informações do Último Usuário */}
            {hoveredLote.ultimoUsuarioEdicao && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex items-center gap-2 text-xs">
                  <User className="w-3 h-3 text-gray-500" />
                  <span className="text-gray-600">Última edição:</span>
                  <span className="text-gray-900 font-semibold">{hoveredLote.ultimoUsuarioEdicao}</span>
                </div>
                {hoveredLote.dataUltimaEdicao && (
                  <div className="flex items-center gap-2 text-xs mt-1">
                    <Calendar className="w-3 h-3 text-gray-500" />
                    <span className="text-gray-600">Em:</span>
                    <span className="text-gray-900">{new Date(hoveredLote.dataUltimaEdicao).toLocaleString('pt-BR')}</span>
                  </div>
                )}
              </div>
            )}

            {/* Indicador de clique */}
            <div className="mt-3 pt-3 border-t border-gray-200 text-center">
              <span className="text-xs text-gray-500 italic">Clique para abrir detalhes completos</span>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Informações do Lote */}
      {selectedLote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] shadow-2xl flex flex-col">
            {/* Cabeçalho Fixo */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-white rounded-t-2xl">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Package className="w-6 h-6 text-blue-600" />
                Informações do Lote
              </h3>
              <button
                onClick={handleExit}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conteúdo com Scroll */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              {/* Código e Status */}
              <div className="flex justify-between items-center">
                <h4 className="text-2xl font-bold text-gray-900">{selectedLote.codigo}</h4>
                <span className={`inline-flex px-3 py-1 rounded-lg text-sm font-semibold border ${
                  selectedLote.status === 'MATRIZ' ? 'bg-green-100 text-green-800 border-green-200' :
                  selectedLote.status === 'RESERVA' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                  'bg-red-100 text-red-800 border-red-200'
                }`}>
                  {selectedLote.status}
                </span>
              </div>

              {/* Localização */}
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-5 h-5" />
                <span className="font-medium">Localização:</span>
                <span className="text-gray-900 font-bold">{selectedLote.rua} - {selectedLote.casa}</span>
              </div>

              {/* Informações Principais */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-blue-700 font-medium">Cultivar:</span>
                    <div className="text-blue-900 font-bold">{selectedLote.cultivar}</div>
                  </div>
                  <div>
                    <span className="text-blue-700 font-medium">Categoria:</span>
                    <div className="text-blue-900 font-bold">{selectedLote.categoria}</div>
                  </div>
                  <div>
                    <span className="text-blue-700 font-medium">Peneira:</span>
                    <div className="text-blue-900 font-bold">{selectedLote.peneira}</div>
                  </div>
                  <div>
                    <span className="text-blue-700 font-medium">Embalagem:</span>
                    <div className="text-blue-900 font-bold">
                      {selectedLote.tipoEmbalagem === 'SACO' ? 'Saco' : 'Big Bag'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quantidades */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-200">
                  <div className="text-lg font-bold text-blue-700">{selectedLote.volumeProduzido.toLocaleString()}</div>
                  <div className="text-xs text-blue-600 font-medium">Produzido</div>
                </div>
                <div className="bg-orange-50 rounded-xl p-3 text-center border border-orange-200">
                  <div className="text-lg font-bold text-orange-700 flex items-center justify-center gap-1">
                    <TrendingDown className="w-4 h-4" />
                    {selectedLote.expedido.toLocaleString()}
                  </div>
                  <div className="text-xs text-orange-600 font-medium">Expedido</div>
                </div>
                <div className="bg-green-50 rounded-xl p-3 text-center border border-green-200">
                  <div className="text-lg font-bold text-green-700 flex items-center justify-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    {selectedLote.saldo.toLocaleString()}
                  </div>
                  <div className="text-xs text-green-600 font-medium">Saldo</div>
                </div>
              </div>

              {/* Progresso de Expedição */}
              {selectedLote.expedido > 0 && (
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2 font-medium">
                    <span>Progresso de Expedição</span>
                    <span>{((selectedLote.expedido / selectedLote.volumeProduzido) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                    <div 
                      className="bg-gradient-to-r from-orange-500 via-amber-500 to-red-500 h-3 rounded-full transition-all duration-700 shadow-lg relative overflow-hidden"
                      style={{ width: `${(selectedLote.expedido / selectedLote.volumeProduzido) * 100}%` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Informações Adicionais */}
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600 font-medium">Data Entrada:</span>
                    <span className="text-gray-900">{selectedLote.dataEntrada}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600 font-medium">Última Movimentação:</span>
                    <span className="text-gray-900">{selectedLote.ultimaMovimentacao}</span>
                  </div>
                  {selectedLote.pms && (
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600 font-medium">PMS:</span>
                      <span className="text-gray-900">{selectedLote.pms}g</span>
                    </div>
                  )}
                  {selectedLote.pesoTotal && (
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600 font-medium">Peso Total:</span>
                      <span className="text-gray-900">{selectedLote.pesoTotal.toLocaleString()} kg</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Informações do Último Usuário */}
              {selectedLote.ultimoUsuarioEdicao && (
                <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl p-4 border border-slate-200 shadow-inner">
                  <h5 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Última Alteração
                  </h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600 font-medium">Usuário:</span>
                      <span className="text-gray-900 font-bold">{selectedLote.ultimoUsuarioEdicao}</span>
                    </div>
                    {selectedLote.dataUltimaEdicao && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-600 font-medium">Data/Hora:</span>
                        <span className="text-gray-900">{new Date(selectedLote.dataUltimaEdicao).toLocaleString('pt-BR')}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Botões de Ação */}
              {isAuthenticated && (
                <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl p-4 border border-slate-200">
                  <h5 className="text-sm font-semibold text-slate-700 mb-3">Ações Disponíveis</h5>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        onViewHistory?.(selectedLote);
                        setSelectedLote(null);
                      }}
                      disabled={!canView}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 text-sm font-medium ${
                        canView 
                          ? 'bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 hover:shadow-md' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                      }`}
                      title="Ver Histórico"
                    >
                      <History className="w-4 h-4" />
                      Histórico
                    </button>

                    <button
                      onClick={() => {
                        onEdit?.(selectedLote);
                        setSelectedLote(null);
                      }}
                      disabled={!canEdit}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 text-sm font-medium ${
                        canEdit 
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 hover:shadow-md' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                      }`}
                      title="Editar Lote"
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </button>

                    <button
                      onClick={() => {
                        onBaixaEstoque?.(selectedLote);
                        setSelectedLote(null);
                      }}
                      disabled={!canEdit}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 text-sm font-medium ${
                        canEdit 
                          ? 'bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 hover:shadow-md' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                      }`}
                      title="Dar Baixa no Estoque"
                    >
                      <TrendingDown className="w-4 h-4" />
                      Baixa Estoque
                    </button>

                    <button
                      onClick={() => {
                        onEditExpedicao?.(selectedLote);
                        setSelectedLote(null);
                      }}
                      disabled={!canEdit}
                      className={`flex items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 text-sm font-medium ${
                        canEdit 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 hover:shadow-md' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                      }`}
                      title="Editar Expedição"
                    >
                      <TrendingUp className="w-4 h-4" />
                      Editar Expedição
                    </button>
                  </div>

                  {/* Botão de Salvar Edições */}
                  <div className="mt-3 pt-3 border-t border-slate-300">
                    <button
                      onClick={handleSaveEditions}
                      className="w-full flex items-center justify-center gap-2 p-3 bg-green-50 text-green-700 border border-green-200 rounded-xl hover:bg-green-100 hover:shadow-md transition-all duration-300 text-sm font-medium"
                      title="Salvar Edições"
                    >
                      <Save className="w-4 h-4" />
                      Salvar Edições
                    </button>
                  </div>

                  {/* Botão de Excluir - Separado e com destaque */}
                  {canDelete && (
                    <div className="mt-3 pt-3 border-t border-slate-300">
                      <button
                        onClick={() => handleDelete(selectedLote)}
                        className="w-full flex items-center justify-center gap-2 p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl hover:bg-red-100 hover:shadow-md transition-all duration-300 text-sm font-medium"
                        title="Excluir Lote"
                      >
                        <Trash2 className="w-4 h-4" />
                        Excluir Lote
                      </button>
                    </div>
                  )}

                  {/* Indicador de Permissões */}
                  <div className="mt-3 pt-3 border-t border-slate-300">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Nível de acesso:</span>
                      <span className={`px-2 py-1 rounded-full font-medium ${
                        userLevel === 'ADMINISTRADOR' ? 'bg-red-100 text-red-800' :
                        userLevel === 'USUARIO' ? 'bg-green-100 text-green-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {userLevel || 'Não autenticado'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Rodapé Fixo com Botões */}
            <div className="flex justify-between gap-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <button
                onClick={handleExit}
                className="flex-1 px-4 py-3 text-red-600 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 hover:shadow-md transition-all duration-300 font-semibold flex items-center justify-center gap-2"
                title="Sair sem salvar"
              >
                <X className="w-4 h-4" />
                Sair
              </button>
              
              <button
                onClick={handleSaveEditions}
                className="flex-1 px-4 py-3 text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl hover:from-green-700 hover:to-emerald-700 hover:shadow-md transition-all duration-300 font-semibold flex items-center justify-center gap-2"
                title="Salvar todas as edições"
              >
                <Save className="w-4 h-4" />
                Salvar Edições
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapVisualization;