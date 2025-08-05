import React, { useState, useEffect } from 'react';
import { X, Edit, TrendingUp, TrendingDown, User, Calendar } from 'lucide-react';
import { Lote, MovimentacaoEstoque } from '../types/Lote';
import toast from 'react-hot-toast';

interface EditExpedicaoModalProps {
  lote: Lote | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (loteId: string, novoExpedido: number, usuario: string, observacoes?: string) => void;
}

const EditExpedicaoModal: React.FC<EditExpedicaoModalProps> = ({
  lote,
  isOpen,
  onClose,
  onSave,
}) => {
  const [novoExpedido, setNovoExpedido] = useState<number>(0);
  const [usuario, setUsuario] = useState<string>('');
  const [observacoes, setObservacoes] = useState<string>('');

  useEffect(() => {
    if (lote) {
      setNovoExpedido(lote.expedido);
      setUsuario('');
      setObservacoes('');
    }
  }, [lote]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!lote) return;
    
    if (!usuario.trim()) {
      toast.error('Nome do usuário é obrigatório');
      return;
    }
    
    if (novoExpedido < 0) {
      toast.error('Quantidade expedida não pode ser negativa');
      return;
    }
    
    if (novoExpedido > lote.volumeProduzido) {
      toast.error('Quantidade expedida não pode ser maior que o volume produzido');
      return;
    }

    onSave(lote.id, novoExpedido, usuario.trim(), observacoes.trim() || undefined);
    toast.success(`Expedição do lote ${lote.codigo} atualizada com sucesso!`);
    
    // Reset form
    setNovoExpedido(0);
    setUsuario('');
    setObservacoes('');
    onClose();
  };

  if (!isOpen || !lote) return null;

  const diferencaExpedicao = novoExpedido - lote.expedido;
  const novoSaldo = lote.volumeProduzido - novoExpedido;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[70vh] overflow-hidden flex flex-col">
        {/* Cabeçalho Fixo */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Edit className="w-6 h-6 text-blue-600" />
            Editar Expedição
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conteúdo com Scroll */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Informações do Lote</h3>
            <div className="text-sm text-blue-800 space-y-1">
              <div><strong>Código:</strong> {lote.codigo}</div>
              <div><strong>Cultivar:</strong> {lote.cultivar}</div>
              <div><strong>Volume Produzido:</strong> {lote.volumeProduzido} unidades</div>
              <div><strong>Expedido Atual:</strong> {lote.expedido} unidades</div>
              <div><strong>Saldo Atual:</strong> {lote.saldo} unidades</div>
            </div>
          </div>

          {/* Informações do Último Usuário */}
          {lote.ultimoUsuarioEdicao && (
            <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg p-3 border border-slate-200 shadow-inner">
              <h4 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />
                Última Alteração
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600 font-medium">Usuário:</span>
                  <span className="text-gray-900 font-bold">{lote.ultimoUsuarioEdicao}</span>
                </div>
                {lote.dataUltimaEdicao && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-600 font-medium">Data/Hora:</span>
                    <span className="text-gray-900">{new Date(lote.dataUltimaEdicao).toLocaleString('pt-BR')}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nova Quantidade Expedida *
            </label>
            <input
              type="number"
              min="0"
              max={lote.volumeProduzido}
              value={novoExpedido}
              onChange={(e) => setNovoExpedido(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Digite a nova quantidade"
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              Máximo: {lote.volumeProduzido} unidades
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Usuário *
            </label>
            <input
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Digite seu nome"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observações da Alteração
            </label>
            <textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Correção de erro de digitação, Ajuste de inventário, Expedição não registrada..."
            />
          </div>

          {/* Resumo da Alteração */}
          <div className={`p-4 rounded-lg border ${
            diferencaExpedicao > 0 
              ? 'bg-orange-50 border-orange-200' 
              : diferencaExpedicao < 0 
                ? 'bg-green-50 border-green-200'
                : 'bg-gray-50 border-gray-200'
          }`}>
            <h4 className="font-medium text-gray-900 mb-3">Resumo da Alteração</h4>
            
            {/* Informações do Usuário Atual */}
            {usuario.trim() && (
              <div className="mb-2 p-2 bg-white/70 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-600 font-medium">Alteração será registrada por:</span>
                  <span className="text-blue-900 font-bold">{usuario.trim()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm mt-1">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-600 font-medium">Data/Hora:</span>
                  <span className="text-blue-900">{new Date().toLocaleString('pt-BR')}</span>
                </div>
              </div>
            )}
            
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span>Expedido Atual:</span>
                <span className="font-medium">{lote.expedido}</span>
              </div>
              <div className="flex justify-between">
                <span>Nova Expedição:</span>
                <span className="font-medium">{novoExpedido}</span>
              </div>
              <div className={`flex justify-between items-center ${
                diferencaExpedicao > 0 ? 'text-orange-700' : 
                diferencaExpedicao < 0 ? 'text-green-700' : 'text-gray-700'
              }`}>
                <span>Diferença:</span>
                <span className="font-bold flex items-center gap-1">
                  {diferencaExpedicao > 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : diferencaExpedicao < 0 ? (
                    <TrendingDown className="w-4 h-4" />
                  ) : null}
                  {diferencaExpedicao > 0 ? '+' : ''}{diferencaExpedicao}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-300">
                <span>Novo Saldo:</span>
                <span className="font-bold text-green-600">{novoSaldo}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé Fixo com Botões */}
        <form onSubmit={handleSubmit} className="border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <div className="flex justify-between gap-3 p-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-3 py-2 text-red-600 bg-red-50 border border-red-200 rounded-xl hover:bg-red-100 hover:shadow-md transition-all duration-300 font-semibold flex items-center justify-center gap-2"
              title="Cancelar sem salvar"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
            
            <button
              type="submit"
              disabled={!usuario.trim()}
              className="flex-1 px-3 py-2 text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl hover:from-green-700 hover:to-emerald-700 hover:shadow-md transition-all duration-300 font-semibold flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              title="Salvar alterações"
            >
              <Edit className="w-4 h-4" />
              Salvar Edições
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditExpedicaoModal;