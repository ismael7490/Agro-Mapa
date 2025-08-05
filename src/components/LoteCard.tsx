import React from 'react';
import { MapPin, Package, TrendingDown, TrendingUp, Edit, Calendar, History, Trash2, User } from 'lucide-react';
import { Lote } from '../types/Lote';

interface LoteCardProps {
  lote: Lote;
  onEdit: (lote: Lote) => void;
  onBaixaEstoque: (lote: Lote) => void;
  onViewHistory: (lote: Lote) => void;
  onDelete: (lote: Lote) => void;
  onEditExpedicao: (lote: Lote) => void;
  userLevel?: string;
  isAuthenticated: boolean;
}

const LoteCard: React.FC<LoteCardProps> = ({ 
  lote, 
  onEdit, 
  onBaixaEstoque, 
  onViewHistory, 
  onDelete, 
  onEditExpedicao,
  userLevel,
  isAuthenticated
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'MATRIZ': return 'bg-green-100 text-green-800 border-green-200';
      case 'RESERVA': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CONDENADO': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const percentualExpedido = lote.volumeProduzido > 0 
    ? ((lote.expedido / lote.volumeProduzido) * 100).toFixed(1)
    : '0';

  const percentualSaldo = lote.volumeProduzido > 0 
    ? ((lote.saldo / lote.volumeProduzido) * 100).toFixed(1)
    : '0';

  const handleDelete = () => {
    if (window.confirm(`Tem certeza que deseja excluir o lote ${lote.codigo}?\n\nEsta ação não pode ser desfeita.`)) {
      onDelete(lote);
    }
  };

  const canEdit = isAuthenticated && (userLevel === 'ADMINISTRADOR' || userLevel === 'USUARIO');
  const canDelete = isAuthenticated && (userLevel === 'ADMINISTRADOR' || userLevel === 'USUARIO');
  const canView = isAuthenticated;

  return (
    <div className="bg-white/98 backdrop-blur-lg rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200/50 hover:border-gray-300/50 transform hover:-translate-y-1 group">
      <div className="p-2 sm:p-3">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-1 group-hover:from-slate-900 group-hover:to-slate-700 transition-all duration-300 break-words">
              {lote.codigo}
            </h3>
            <span className={`inline-flex px-2 py-1 rounded-lg text-xs font-semibold border ${getStatusColor(lote.status)}`}>
              {lote.status}
            </span>
          </div>
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => onViewHistory(lote)}
              disabled={!canView}
              className={`p-1.5 sm:p-2 rounded-lg transition-all duration-300 hover:scale-110 hover:shadow-lg group/btn ${
                canView 
                  ? 'text-purple-600 hover:bg-purple-50' 
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              title="Ver Histórico"
            >
              <History className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover/btn:scale-110 transition-transform duration-300" />
            </button>
            <button
              onClick={() => onEdit(lote)}
              disabled={!canEdit}
              className={`p-1.5 sm:p-2 rounded-lg transition-all duration-300 hover:scale-110 hover:shadow-lg group/btn ${
                canEdit 
                  ? 'text-blue-600 hover:bg-blue-50' 
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              title="Editar Lote"
            >
              <Edit className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover/btn:scale-110 transition-transform duration-300" />
            </button>
            <button
              onClick={() => onBaixaEstoque(lote)}
              disabled={!canEdit}
              className={`p-1.5 sm:p-2 rounded-lg transition-all duration-300 hover:scale-110 hover:shadow-lg group/btn ${
                canEdit 
                  ? 'text-orange-600 hover:bg-orange-50' 
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              title="Dar Baixa no Estoque"
            >
              <TrendingDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover/btn:scale-110 transition-transform duration-300" />
            </button>
            <button
              onClick={() => onEditExpedicao(lote)}
              disabled={!canEdit}
              className={`p-1.5 sm:p-2 rounded-lg transition-all duration-300 hover:scale-110 hover:shadow-lg group/btn ${
                canEdit 
                  ? 'text-emerald-600 hover:bg-emerald-50' 
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              title="Editar Expedição"
            >
              <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover/btn:scale-110 transition-transform duration-300" />
            </button>
            <button
              onClick={handleDelete}
              disabled={!canDelete}
              className={`p-1.5 sm:p-2 rounded-lg transition-all duration-300 hover:scale-110 hover:shadow-lg group/btn ${
                canDelete 
                  ? 'text-red-600 hover:bg-red-50' 
                  : 'text-gray-400 cursor-not-allowed'
              }`}
              title="Excluir Lote"
            >
              <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover/btn:scale-110 transition-transform duration-300" />
            </button>
          </div>
        </div>

        {/* Indicador de Permissões */}
        {isAuthenticated && (
          <div className="mb-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500">Nível de acesso:</span>
              <span className={`px-2 py-1 rounded-full font-medium ${
                userLevel === 'ADMINISTRADOR' ? 'bg-red-100 text-red-800' :
                userLevel === 'USUARIO' ? 'bg-green-100 text-green-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {userLevel}
              </span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-1 mb-2">
          <div className="space-y-2">
            <div className="flex items-center text-xs sm:text-sm text-gray-600">
              <Package className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
              <span className="font-medium">Cultivar:</span>
              <span className="ml-1 truncate">{lote.cultivar}</span>
            </div>
            <div className="flex items-center text-xs sm:text-sm text-gray-600">
              <span className="font-medium">Categoria:</span>
              <span className="ml-1">{lote.categoria}</span>
            </div>
            <div className="flex items-center text-xs sm:text-sm text-gray-600">
              <span className="font-medium">Peneira:</span>
              <span className="ml-1">{lote.peneira}</span>
            </div>
            {lote.pms && (
              <div className="flex items-center text-xs sm:text-sm text-gray-600">
                <span className="font-medium">PMS:</span>
                <span className="ml-1">{lote.pms}g</span>
              </div>
            )}
            <div className="flex items-center text-xs sm:text-sm text-gray-600">
              <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
              <span className="font-medium">Localização:</span>
              <span className="ml-1">{lote.rua} - {lote.casa}</span>
            </div>
            <div className="flex items-center text-xs sm:text-sm text-gray-600">
              <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-2 flex-shrink-0" />
              <span className="font-medium">Data Entrada:</span>
              <span className="ml-1">{lote.dataEntrada}</span>
            </div>
            <div className="flex items-center text-xs sm:text-sm text-gray-600">
              <span className="font-medium">Última Mov.:</span>
              <span className="ml-1">{lote.ultimaMovimentacao}</span>
            </div>
            {lote.tipoEmbalagem && (
              <div className="flex items-center text-xs sm:text-sm text-gray-600">
                <span className="font-medium">Embalagem:</span>
                <span className="ml-1">{lote.tipoEmbalagem === 'SACO' ? 'Saco' : 'Big Bag'}</span>
              </div>
            )}
            {lote.pesoTotal && (
              <div className="flex items-center text-xs sm:text-sm text-gray-600">
                <span className="font-medium">Peso Total:</span>
                <span className="ml-1">{lote.pesoTotal.toLocaleString()} kg</span>
              </div>
            )}
          </div>
          </div>
        </div>

        {/* Informações do Último Usuário */}
        {lote.ultimoUsuarioEdicao && (
          <div className="mt-2 p-2 bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg border border-slate-200 shadow-inner">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600">
              <User className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="font-medium">Última edição por:</span>
              <span className="text-slate-900 font-bold truncate">{lote.ultimoUsuarioEdicao}</span>
            </div>
            {lote.dataUltimaEdicao && (
              <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3 flex-shrink-0" />
                <span>{new Date(lote.dataUltimaEdicao).toLocaleString('pt-BR')}</span>
              </div>
            )}
          </div>
        )}
        
        <div className="grid grid-cols-3 gap-2 p-2 sm:p-3 bg-gradient-to-r from-slate-50 via-gray-50 to-slate-50 rounded-lg shadow-inner border border-slate-200/50 mt-2">
          <div className="text-center">
            <div className="text-sm sm:text-lg font-bold text-blue-700 mb-1">{lote.volumeProduzido.toLocaleString()}</div>
            <div className="text-xs sm:text-sm text-slate-600 font-semibold">Produzido</div>
          </div>
          {lote.expedido > 0 ? (
            <div className="text-center">
              <div className="text-sm sm:text-lg font-bold text-orange-700 flex items-center justify-center gap-1 mb-1">
                <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5" />
                {lote.expedido.toLocaleString()}
              </div>
              <div className="text-xs sm:text-sm text-slate-600 font-semibold">Expedido ({percentualExpedido}%)</div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-sm sm:text-lg font-bold text-purple-700 flex items-center justify-center gap-1 mb-1">
                <Package className="w-4 h-4 sm:w-5 sm:h-5" />
                {lote.saldo.toLocaleString()}
              </div>
              <div className="text-xs sm:text-sm text-slate-600 font-semibold">Saldo de Formação</div>
            </div>
          )}
          <div className="text-center">
            <div className="text-sm sm:text-lg font-bold text-emerald-700 flex items-center justify-center gap-1 mb-1">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
              {lote.saldo.toLocaleString()}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 font-semibold">Saldo ({percentualSaldo}%)</div>
          </div>
        </div>

        {lote.expedido > 0 && (
          <div className="mt-2">
            <div className="flex justify-between text-xs sm:text-sm text-slate-600 mb-2 font-semibold">
              <span>Progresso de Expedição</span>
              <span>{percentualExpedido}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 shadow-inner">
              <div 
                className="bg-gradient-to-r from-orange-500 via-amber-500 to-red-500 h-2 rounded-full transition-all duration-700 shadow-lg relative overflow-hidden"
                style={{ width: `${percentualExpedido}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
              </div>
            </div>
          </div>
        )}
      </div>
  );
};

export default LoteCard;