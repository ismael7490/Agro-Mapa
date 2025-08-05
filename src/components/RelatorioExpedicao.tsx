import React, { useState, useMemo } from 'react';
import { X, Download, FileText, Calendar, Package, TrendingDown } from 'lucide-react';
import { Lote, MovimentacaoEstoque } from '../types/Lote';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import toast from 'react-hot-toast';

interface RelatorioExpedicaoProps {
  isOpen: boolean;
  onClose: () => void;
  lotes: Lote[];
  movimentacoes: MovimentacaoEstoque[];
}

const RelatorioExpedicao: React.FC<RelatorioExpedicaoProps> = ({
  isOpen,
  onClose,
  lotes,
  movimentacoes,
}) => {
  const [dataInicio, setDataInicio] = useState(new Date().toISOString().split('T')[0]);
  const [dataFim, setDataFim] = useState(new Date().toISOString().split('T')[0]);

  const relatorioData = useMemo(() => {
    const inicio = new Date(dataInicio);
    const fim = new Date(dataFim);
    fim.setHours(23, 59, 59, 999);

    // Filtrar movimentações de saída no período
    const expedicoesNoPeriodo = movimentacoes.filter(mov => {
      const dataMovimentacao = new Date(mov.data);
      return mov.tipo === 'SAIDA' && 
             dataMovimentacao >= inicio && 
             dataMovimentacao <= fim;
    });

    // Agrupar por cultivar
    const expedicoesPorCultivar = expedicoesNoPeriodo.reduce((acc, mov) => {
      const lote = lotes.find(l => l.id === mov.loteId);
      if (lote) {
        const cultivar = lote.cultivar || 'Não informado';
        if (!acc[cultivar]) {
          acc[cultivar] = {
            cultivar,
            quantidade: 0,
            lotes: [],
            movimentacoes: []
          };
        }
        acc[cultivar].quantidade += mov.quantidade;
        if (!acc[cultivar].lotes.find(l => l.id === lote.id)) {
          acc[cultivar].lotes.push(lote);
        }
        acc[cultivar].movimentacoes.push({
          ...mov,
          lote: lote
        });
      }
      return acc;
    }, {} as Record<string, any>);

    const totalExpedido = expedicoesNoPeriodo.reduce((acc, mov) => acc + mov.quantidade, 0);
    const totalLotesAfetados = new Set(expedicoesNoPeriodo.map(mov => mov.loteId)).size;

    return {
      expedicoesNoPeriodo,
      expedicoesPorCultivar: Object.values(expedicoesPorCultivar),
      totalExpedido,
      totalLotesAfetados,
      periodo: { inicio: dataInicio, fim: dataFim }
    };
  }, [lotes, movimentacoes, dataInicio, dataFim]);

  const gerarPDF = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      
      // Cabeçalho
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('RELATÓRIO DIÁRIO DE EXPEDIÇÃO', pageWidth / 2, 20, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Período: ${new Date(dataInicio).toLocaleDateString('pt-BR')} a ${new Date(dataFim).toLocaleDateString('pt-BR')}`, pageWidth / 2, 30, { align: 'center' });
      doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, pageWidth / 2, 37, { align: 'center' });

      // Resumo Geral
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('RESUMO GERAL', 14, 55);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text(`Total Expedido: ${relatorioData.totalExpedido.toLocaleString()} unidades`, 14, 65);
      doc.text(`Lotes Afetados: ${relatorioData.totalLotesAfetados}`, 14, 72);
      doc.text(`Cultivares Expedidos: ${relatorioData.expedicoesPorCultivar.length}`, 14, 79);

      // Tabela por Cultivar
      const cultivarTableData = relatorioData.expedicoesPorCultivar.map(item => [
        item.cultivar,
        item.quantidade.toLocaleString(),
        item.lotes.length.toString(),
        `${((item.quantidade / relatorioData.totalExpedido) * 100).toFixed(1)}%`
      ]);

      (doc as any).autoTable({
        head: [['Cultivar', 'Quantidade', 'Lotes', '% do Total']],
        body: cultivarTableData,
        startY: 90,
        theme: 'grid',
        headStyles: { fillColor: [34, 197, 94] },
        styles: { fontSize: 10 },
      });

      // Detalhamento por Movimentação
      if (relatorioData.expedicoesNoPeriodo.length > 0) {
        const finalY = (doc as any).lastAutoTable.finalY + 15;
        
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('DETALHAMENTO DAS EXPEDIÇÕES', 14, finalY);

        const movimentacaoTableData = relatorioData.expedicoesNoPeriodo.map(mov => {
          const lote = lotes.find(l => l.id === mov.loteId);
          return [
            new Date(mov.data).toLocaleDateString('pt-BR'),
            new Date(mov.data).toLocaleTimeString('pt-BR'),
            lote?.codigo || 'N/A',
            lote?.cultivar || 'N/A',
            mov.quantidade.toLocaleString(),
            mov.observacoes || 'Sem observações'
          ];
        });

        (doc as any).autoTable({
          head: [['Data', 'Hora', 'Lote', 'Cultivar', 'Quantidade', 'Observações']],
          body: movimentacaoTableData,
          startY: finalY + 10,
          theme: 'grid',
          headStyles: { fillColor: [249, 115, 22] },
          styles: { fontSize: 9 },
          columnStyles: {
            5: { cellWidth: 40 }
          }
        });
      }

      // Salvar PDF
      const nomeArquivo = `relatorio-expedicao-${dataInicio}-${dataFim}.pdf`;
      doc.save(nomeArquivo);
      toast.success('Relatório PDF gerado com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      toast.error('Erro ao gerar relatório PDF');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            Relatório Diário de Expedição
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Filtros de Data */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Período do Relatório</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Início
                </label>
                <input
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Fim
                </label>
                <input
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={gerarPDF}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Baixar PDF
              </button>
            </div>
          </div>

          {/* Resumo Geral */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Total Expedido</span>
              </div>
              <div className="text-2xl font-bold text-blue-900">
                {relatorioData.totalExpedido.toLocaleString()}
              </div>
              <div className="text-sm text-blue-700">unidades</div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">Lotes Afetados</span>
              </div>
              <div className="text-2xl font-bold text-green-900">
                {relatorioData.totalLotesAfetados}
              </div>
              <div className="text-sm text-green-700">lotes</div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">Cultivares</span>
              </div>
              <div className="text-2xl font-bold text-purple-900">
                {relatorioData.expedicoesPorCultivar.length}
              </div>
              <div className="text-sm text-purple-700">variedades</div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-medium text-orange-800">Movimentações</span>
              </div>
              <div className="text-2xl font-bold text-orange-900">
                {relatorioData.expedicoesNoPeriodo.length}
              </div>
              <div className="text-sm text-orange-700">registros</div>
            </div>
          </div>

          {/* Expedição por Cultivar */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Expedição por Cultivar</h3>
            {relatorioData.expedicoesPorCultivar.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>Nenhuma expedição encontrada no período selecionado.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left p-3 font-medium text-gray-900">Cultivar</th>
                      <th className="text-right p-3 font-medium text-gray-900">Quantidade</th>
                      <th className="text-center p-3 font-medium text-gray-900">Lotes</th>
                      <th className="text-right p-3 font-medium text-gray-900">% do Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorioData.expedicoesPorCultivar
                      .sort((a, b) => b.quantidade - a.quantidade)
                      .map((item, index) => (
                        <tr key={index} className="border-t border-gray-200">
                          <td className="p-3 font-medium">{item.cultivar}</td>
                          <td className="p-3 text-right">{item.quantidade.toLocaleString()}</td>
                          <td className="p-3 text-center">{item.lotes.length}</td>
                          <td className="p-3 text-right">
                            {((item.quantidade / relatorioData.totalExpedido) * 100).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Detalhamento das Movimentações */}
          {relatorioData.expedicoesNoPeriodo.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Detalhamento das Expedições</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left p-3 font-medium text-gray-900">Data/Hora</th>
                      <th className="text-left p-3 font-medium text-gray-900">Lote</th>
                      <th className="text-left p-3 font-medium text-gray-900">Cultivar</th>
                      <th className="text-right p-3 font-medium text-gray-900">Quantidade</th>
                      <th className="text-left p-3 font-medium text-gray-900">Observações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorioData.expedicoesNoPeriodo
                      .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
                      .map((mov, index) => {
                        const lote = lotes.find(l => l.id === mov.loteId);
                        return (
                          <tr key={index} className="border-t border-gray-200">
                            <td className="p-3">
                              <div>{new Date(mov.data).toLocaleDateString('pt-BR')}</div>
                              <div className="text-gray-500 text-xs">
                                {new Date(mov.data).toLocaleTimeString('pt-BR')}
                              </div>
                            </td>
                            <td className="p-3 font-medium">{lote?.codigo || 'N/A'}</td>
                            <td className="p-3">{lote?.cultivar || 'N/A'}</td>
                            <td className="p-3 text-right font-medium">
                              {mov.quantidade.toLocaleString()}
                            </td>
                            <td className="p-3 text-gray-600">
                              {mov.observacoes || 'Sem observações'}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RelatorioExpedicao;