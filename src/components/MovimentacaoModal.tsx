import React, { useState } from 'react';
import { X, TrendingUp, Calendar, FileText } from 'lucide-react';
import { Lote, MovimentacaoEstoque } from '../types/Lote';
import toast from 'react-hot-toast';

interface MovimentacaoModalProps {
  lote: Lote | null;
  isOpen: boolean;
  onClose: () => void;
  movimentacoes: MovimentacaoEstoque[];
}

const MovimentacaoModal: React.FC<MovimentacaoModalProps> = ({
  lote,
  isOpen,
  onClose,
  movimentacoes,
}) => {
  if (!isOpen || !lote) return null;

  const movimentacoesLote = movimentacoes.filter(m => m.loteId === lote.id);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            Histórico de Movimentações - {lote.codigo}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">Informações do Lote</h3>
            <div className="grid grid-cols-2 gap-4 text-sm text-blue-800">
              <div><strong>Cultivar:</strong> {lote.cultivar}</div>
              <div><strong>Categoria:</strong> {lote.categoria}</div>
              <div><strong>Localização:</strong> {lote.rua} - {lote.casa}</div>
              <div><strong>Status:</strong> {lote.status}</div>
              <div><strong>Volume Produzido:</strong> {lote.volumeProduzido}</div>
              <div><strong>Saldo Atual:</strong> {lote.saldo}</div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Histórico de Movimentações ({movimentacoesLote.length})
            </h3>

            {movimentacoesLote.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>Nenhuma movimentação registrada para este lote.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {movimentacoesLote
                  .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
                  .map((mov, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border-l-4 ${
                        mov.tipo === 'ENTRADA'
                          ? 'bg-green-50 border-green-400'
                          : 'bg-orange-50 border-orange-400'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          {mov.tipo === 'ENTRADA' ? (
                            <TrendingUp className="w-5 h-5 text-green-600" />
                          ) : (
                            <TrendingUp className="w-5 h-5 text-orange-600 rotate-180" />
                          )}
                          <span className={`font-semibold ${
                            mov.tipo === 'ENTRADA' ? 'text-green-800' : 'text-orange-800'
                          }`}>
                            {mov.tipo === 'ENTRADA' ? 'ENTRADA' : 'SAÍDA'}
                          </span>
                        </div>
                        <span className={`text-lg font-bold ${
                          mov.tipo === 'ENTRADA' ? 'text-green-600' : 'text-orange-600'
                        }`}>
                          {mov.tipo === 'ENTRADA' ? '+' : '-'}{mov.quantidade}
                        </span>
                      </div>
                      
                      <div className="mt-2 text-sm text-gray-600">
                        <div><strong>Data:</strong> {formatDate(mov.data)}</div>
                        {mov.usuario && (
                          <div><strong>Usuário:</strong> {mov.usuario}</div>
                        )}
                        <div className="mt-1">
                          <strong>Observações:</strong> {mov.observacoes || 'Sem observações'}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

export default MovimentacaoModal;