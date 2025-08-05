import React, { useState } from 'react';
import { X, TrendingDown, AlertTriangle, User, Calendar, Package } from 'lucide-react';
import { Lote } from '../types/Lote';
import toast from 'react-hot-toast';

interface BaixaEstoqueModalProps {
  lote: Lote | null;
  isOpen: boolean;
  onClose: () => void;
  onBaixaEstoque: (loteId: string, quantidade: number, observacoes?: string) => void;
}

const BaixaEstoqueModal: React.FC<BaixaEstoqueModalProps> = ({
  lote,
  isOpen,
  onClose,
  onBaixaEstoque,
}) => {
  const [quantidade, setQuantidade] = useState<number>(0);
  const [observacoes, setObservacoes] = useState<string>('');
  const [usuarioAtual, setUsuarioAtual] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!lote) return;
    
    if (quantidade <= 0) {
      toast.error('A quantidade deve ser maior que zero');
      return;
    }
    
    if (quantidade > lote.saldo) {
      toast.error('Quantidade não pode ser maior que o saldo disponível');
      return;
    }

    onBaixaEstoque(lote.id, quantidade, observacoes);
    toast.success(`Baixa de ${quantidade} unidades realizada com sucesso!`);
    setQuantidade(0);
    setObservacoes('');
    setUsuarioAtual('');
    onClose();
  };

  if (!isOpen || !lote) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[70vh] overflow-hidden flex flex-col">
        {/* Cabeçalho Fixo */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <TrendingDown className="w-6 h-6 text-orange-600" />
            Baixa no Estoque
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
              <div><strong>Saldo Atual:</strong> {lote.saldo} unidades</div>
              <div><strong>Localização:</strong> {lote.rua} - {lote.casa}</div>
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
              Quantidade a Retirar *
            </label>
            <input
              type="number"
              min="1"
              max={lote.saldo}
              value={quantidade}
              onChange={(e) => setQuantidade(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Digite a quantidade"
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              Máximo disponível: {lote.saldo} unidades
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observações
            </label>
            <textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Ex: Expedição para cliente ABC, Venda direta, Transferência para filial..."
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Usuário *
            </label>
            <input
              type="text"
              value={usuarioAtual}
              onChange={(e) => setUsuarioAtual(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Digite seu nome"
              required
            />
          </div>

          {/* Resumo da Operação */}
          <div className="p-3 rounded-lg border bg-orange-50 border-orange-200">
            <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
              <Package className="w-5 h-5 text-orange-600" />
              Resumo da Baixa no Estoque
            </h4>
            
            {/* Informações do Usuário Atual */}
            {usuarioAtual.trim() && (
              <div className="mb-2 p-2 bg-white/70 rounded-lg border border-orange-200">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-orange-600" />
                  <span className="text-gray-600 font-medium">Operação será registrada por:</span>
                  <span className="text-orange-900 font-bold">{usuarioAtual.trim()}</span>
                </div>
                <div className="flex items-center gap-2 text-sm mt-1">
                  <Calendar className="w-4 h-4 text-orange-600" />
                  <span className="text-gray-600 font-medium">Data/Hora:</span>
                  <span className="text-orange-900">{new Date().toLocaleString('pt-BR')}</span>
                </div>
              </div>
            )}
            
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span>Saldo Atual:</span>
                <span className="font-medium">{lote.saldo}</span>
              </div>
              <div className="flex justify-between">
                <span>Quantidade a Retirar:</span>
                <span className="font-medium text-orange-700">-{quantidade}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-orange-300">
                <span>Novo Saldo:</span>
                <span className="font-bold text-green-600">{lote.saldo - quantidade}</span>
              </div>
              <div className="flex justify-between">
                <span>Nova Expedição Total:</span>
                <span className="font-bold text-blue-600">{lote.expedido + quantidade}</span>
              </div>
            </div>
          </div>

          {quantidade > lote.saldo && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span className="text-sm text-red-700">
                Quantidade excede o saldo disponível
              </span>
            </div>
          )}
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
              disabled={quantidade <= 0 || quantidade > lote.saldo || !usuarioAtual.trim()}
              className="flex-1 px-3 py-2 text-white bg-gradient-to-r from-orange-600 to-red-600 rounded-xl hover:from-orange-700 hover:to-red-700 hover:shadow-md transition-all duration-300 font-semibold flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              title="Confirmar baixa no estoque"
            >
              <TrendingDown className="w-4 h-4" />
              Confirmar Baixa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BaixaEstoqueModal;