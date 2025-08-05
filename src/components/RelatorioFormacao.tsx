import React, { useState, useMemo } from 'react';
import { X, Download, FileText, Calendar, Package, Plus } from 'lucide-react';
import { Lote, MovimentacaoEstoque } from '../types/Lote';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import toast from 'react-hot-toast';

interface RelatorioFormacaoProps {
  isOpen: boolean;
  onClose: () => void;
  lotes: Lote[];
  movimentacoes: MovimentacaoEstoque[];
}

const RelatorioFormacao: React.FC<RelatorioFormacaoProps> = ({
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

    // Filtrar lotes criados no período
    const lotesNoPeriodo = lotes.filter(lote => {
      const dataEntrada = new Date(lote.dataEntrada || '');
      return dataEntrada >= inicio && dataEntrada <= fim;
    });

    // Filtrar movimentações de entrada no período
    const entradasNoPeriodo = movimentacoes.filter(mov => {
      const dataMovimentacao = new Date(mov.data);
      return mov.tipo === 'ENTRADA' && 
             dataMovimentacao >= inicio && 
             dataMovimentacao <= fim;
    });

    // Agrupar por cultivar
    const formacaoPorCultivar = lotesNoPeriodo.reduce((acc, lote) => {
      const cultivar = lote.cultivar || 'Não informado';
      if (!acc[cultivar]) {
        acc[cultivar] = {
          cultivar,
          quantidade: 0,
          lotes: [],
          volumeTotal: 0
        };
      }
      acc[cultivar].lotes.push(lote);
      acc[cultivar].quantidade += 1;
      acc[cultivar].volumeTotal += lote.volumeProduzido;
      return acc;
    }, {} as Record<string, any>);

    // Agrupar por data de entrada (produção por dia)
    const producaoPorDia = lotesNoPeriodo.reduce((acc, lote) => {
      const dataEntrada = lote.dataEntrada || '';
      if (!acc[dataEntrada]) {
        acc[dataEntrada] = {
          data: dataEntrada,
          quantidade: 0,
          volumeTotal: 0,
          lotes: []
        };
      }
      acc[dataEntrada].lotes.push(lote);
      acc[dataEntrada].quantidade += 1;
      acc[dataEntrada].volumeTotal += lote.volumeProduzido;
      return acc;
    }, {} as Record<string, any>);
    const totalLotesFormados = lotesNoPeriodo.length;
    const totalVolumeFormado = lotesNoPeriodo.reduce((acc, lote) => acc + lote.volumeProduzido, 0);
    const totalEntradas = entradasNoPeriodo.reduce((acc, mov) => acc + mov.quantidade, 0);

    return {
      lotesNoPeriodo,
      entradasNoPeriodo,
      formacaoPorCultivar: Object.values(formacaoPorCultivar),
      producaoPorDia: Object.values(producaoPorDia),
      totalLotesFormados,
      totalVolumeFormado,
      totalEntradas,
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
      doc.text('RELATÓRIO DIÁRIO DE FORMAÇÃO DE LOTES', pageWidth / 2, 20, { align: 'center' });
      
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
      doc.text(`Lotes Formados: ${relatorioData.totalLotesFormados}`, 14, 65);
      doc.text(`Volume Total: ${relatorioData.totalVolumeFormado.toLocaleString()} unidades`, 14, 72);
      doc.text(`Cultivares Diferentes: ${relatorioData.formacaoPorCultivar.length}`, 14, 79);

      // Tabela por Cultivar
      const cultivarTableData = relatorioData.formacaoPorCultivar.map(item => [
        item.cultivar,
        item.quantidade.toString(),
        item.volumeTotal.toLocaleString(),
        `${((item.volumeTotal / relatorioData.totalVolumeFormado) * 100).toFixed(1)}%`
      ]);

      (doc as any).autoTable({
        head: [['Cultivar', 'Qtd Lotes', 'Volume Total', '% do Volume']],
        body: cultivarTableData,
        startY: 90,
        theme: 'grid',
        headStyles: { fillColor: [34, 197, 94] },
        styles: { fontSize: 10 },
      });

      // Detalhamento dos Lotes
      if (relatorioData.lotesNoPeriodo.length > 0) {
        const finalY1 = (doc as any).lastAutoTable.finalY + 15;
        
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text('DETALHAMENTO DOS LOTES FORMADOS', 14, finalY1);

        const lotesTableData = relatorioData.lotesNoPeriodo.map(lote => [
          lote.codigo,
          lote.cultivar || 'N/A',
          lote.status,
          lote.volumeProduzido.toLocaleString(),
          `${lote.rua} - ${lote.casa}`,
          new Date(lote.dataEntrada || '').toLocaleDateString('pt-BR')
        ]);

        (doc as any).autoTable({
          head: [['Código', 'Cultivar', 'Status', 'Volume', 'Localização', 'Data Entrada']],
          body: lotesTableData,
          startY: finalY1 + 10,
          theme: 'grid',
          headStyles: { fillColor: [249, 115, 22] },
          styles: { fontSize: 9 },
        });
      }

      // Salvar PDF
      const nomeArquivo = `relatorio-formacao-${dataInicio}-${dataFim}.pdf`;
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
            <Plus className="w-6 h-6 text-green-600" />
            Relatório Diário de Formação de Lotes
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
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Plus className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">Lotes Formados</span>
              </div>
              <div className="text-2xl font-bold text-green-900">
                {relatorioData.totalLotesFormados}
              </div>
              <div className="text-sm text-green-700">lotes</div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Volume Total</span>
              </div>
              <div className="text-2xl font-bold text-blue-900">
                {relatorioData.totalVolumeFormado.toLocaleString()}
              </div>
              <div className="text-sm text-blue-700">unidades</div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">Cultivares</span>
              </div>
              <div className="text-2xl font-bold text-purple-900">
                {relatorioData.formacaoPorCultivar.length}
              </div>
              <div className="text-sm text-purple-700">variedades</div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-medium text-orange-800">Entradas</span>
              </div>
              <div className="text-2xl font-bold text-orange-900">
                {relatorioData.totalEntradas.toLocaleString()}
              </div>
              <div className="text-sm text-orange-700">unidades</div>
            </div>
          </div>

          {/* Formação por Cultivar */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Formação por Cultivar</h3>
            {relatorioData.formacaoPorCultivar.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>Nenhum lote formado no período selecionado.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left p-3 font-medium text-gray-900">Cultivar</th>
                      <th className="text-center p-3 font-medium text-gray-900">Qtd Lotes</th>
                      <th className="text-right p-3 font-medium text-gray-900">Volume Total</th>
                      <th className="text-right p-3 font-medium text-gray-900">% do Volume</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorioData.formacaoPorCultivar
                      .sort((a, b) => b.volumeTotal - a.volumeTotal)
                      .map((item, index) => (
                        <tr key={index} className="border-t border-gray-200">
                          <td className="p-3 font-medium">{item.cultivar}</td>
                          <td className="p-3 text-center">{item.quantidade}</td>
                          <td className="p-3 text-right">{item.volumeTotal.toLocaleString()}</td>
                          <td className="p-3 text-right">
                            {((item.volumeTotal / relatorioData.totalVolumeFormado) * 100).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Produção por Dia */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Produção por Dia</h3>
            {relatorioData.producaoPorDia.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p>Nenhuma produção registrada no período selecionado.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left p-3 font-medium text-gray-900">Data</th>
                      <th className="text-center p-3 font-medium text-gray-900">Qtd Lotes</th>
                      <th className="text-right p-3 font-medium text-gray-900">Volume Total</th>
                      <th className="text-right p-3 font-medium text-gray-900">% do Volume</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorioData.producaoPorDia
                      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
                      .map((item, index) => (
                        <tr key={index} className="border-t border-gray-200">
                          <td className="p-3 font-medium">
                            {new Date(item.data).toLocaleDateString('pt-BR')}
                          </td>
                          <td className="p-3 text-center">{item.quantidade}</td>
                          <td className="p-3 text-right">{item.volumeTotal.toLocaleString()}</td>
                          <td className="p-3 text-right">
                            {((item.volumeTotal / relatorioData.totalVolumeFormado) * 100).toFixed(1)}%
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {/* Detalhamento dos Lotes */}
          {relatorioData.lotesNoPeriodo.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Detalhamento dos Lotes Formados</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left p-3 font-medium text-gray-900">Código</th>
                      <th className="text-left p-3 font-medium text-gray-900">Cultivar</th>
                      <th className="text-center p-3 font-medium text-gray-900">Status</th>
                      <th className="text-right p-3 font-medium text-gray-900">Volume</th>
                      <th className="text-center p-3 font-medium text-gray-900">Localização</th>
                      <th className="text-center p-3 font-medium text-gray-900">Data Entrada</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorioData.lotesNoPeriodo
                      .sort((a, b) => new Date(b.dataEntrada || '').getTime() - new Date(a.dataEntrada || '').getTime())
                      .map((lote, index) => (
                        <tr key={index} className="border-t border-gray-200">
                          <td className="p-3 font-medium">{lote.codigo}</td>
                          <td className="p-3">{lote.cultivar}</td>
                          <td className="p-3 text-center">
                            <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                              lote.status === 'MATRIZ' ? 'bg-green-100 text-green-800' :
                              lote.status === 'RESERVA' ? 'bg-blue-100 text-blue-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {lote.status}
                            </span>
                          </td>
                          <td className="p-3 text-right font-medium">
                            {lote.volumeProduzido.toLocaleString()}
                          </td>
                          <td className="p-3 text-center">
                            {lote.rua} - {lote.casa}
                          </td>
                          <td className="p-3 text-center">
                            {new Date(lote.dataEntrada || '').toLocaleDateString('pt-BR')}
                          </td>
                        </tr>
                      ))}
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

export default RelatorioFormacao;