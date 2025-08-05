import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, RadialBarChart, RadialBar } from 'recharts';
import { Lote } from '../types/Lote';

interface ChartsProps {
  lotes: Lote[];
}

const Charts: React.FC<ChartsProps> = ({ lotes }) => {
  // Dados para gráfico de estoque por rua
  const cultivarData = Array.from(new Set(lotes.map(l => l.cultivar))).map(cultivar => {
    const lotesCultivar = lotes.filter(l => l.cultivar === cultivar);
    return {
      cultivar: cultivar?.substring(0, 15) + (cultivar && cultivar.length > 15 ? '...' : ''), // Truncar nome longo
      produzido: lotesCultivar.reduce((acc, l) => acc + l.volumeProduzido, 0),
      expedido: lotesCultivar.reduce((acc, l) => acc + l.expedido, 0),
      saldo: lotesCultivar.reduce((acc, l) => acc + l.saldo, 0),
    };
  }).sort((a, b) => b.saldo - a.saldo); // Ordenar por saldo decrescente

  // Estatísticas gerais
  const totalProduzido = lotes.reduce((acc, l) => acc + l.volumeProduzido, 0);
  const totalExpedido = lotes.reduce((acc, l) => acc + l.expedido, 0);
  const totalSaldo = lotes.reduce((acc, l) => acc + l.saldo, 0);
  const percentualExpedido = totalProduzido > 0 ? ((totalExpedido / totalProduzido) * 100).toFixed(1) : '0';

  // Dados para KPI - Meta vs Realizado
  const kpiData = [
    { value: totalProduzido > 0 ? Math.round((totalExpedido / totalProduzido) * 100) : 0, fill: '#10B981' },
    { value: totalProduzido > 0 ? 100 - Math.round((totalExpedido / totalProduzido) * 100) : 100, fill: '#E5E7EB' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

      {/* KPI - Meta vs Expedido */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-200/50 hover:shadow-3xl transition-all duration-300">
        <div className="mb-6">
          <h3 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            Progresso de Expedição
          </h3>
          <p className="text-slate-500 text-sm mt-1">Percentual de expedição vs meta de produção</p>
        </div>
        <div className="h-64 relative">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart 
              cx="50%" 
              cy="50%" 
              innerRadius="60%" 
              outerRadius="90%" 
              data={kpiData}
              startAngle={90}
              endAngle={-270}
            >
              <RadialBar
                dataKey="value"
                cornerRadius={10}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          
          {/* Texto central do KPI */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
              {percentualExpedido}%
            </div>
            <div className="text-sm text-slate-600 text-center font-semibold mt-2">
              <div className="bg-emerald-50 px-3 py-1 rounded-lg mb-1">
                Expedido: {totalExpedido.toLocaleString()}
              </div>
              <div className="bg-blue-50 px-3 py-1 rounded-lg">
                Meta: {totalProduzido.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
        
        {/* Barra de progresso linear adicional */}
        <div className="mt-6">
          <div className="flex justify-between text-sm text-slate-600 mb-3 font-semibold">
            <span>Progresso da Expedição</span>
            <span>{percentualExpedido}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 shadow-inner">
            <div 
              className="bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 h-4 rounded-full transition-all duration-700 relative shadow-lg overflow-hidden"
              style={{ width: `${Math.min(parseFloat(percentualExpedido), 100)}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
              {parseFloat(percentualExpedido) > 50 && (
                <div className="absolute right-3 top-0 h-full flex items-center">
                  <span className="text-xs text-white font-bold drop-shadow-sm">{percentualExpedido}%</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
            <span>0</span>
            <span>{totalProduzido.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Gráfico de Barras - Estoque por Cultivar */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 border border-gray-200/50 hover:shadow-3xl transition-all duration-300">
        <div className="mb-6">
          <h3 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            Estoque por Cultivar
          </h3>
          <p className="text-slate-500 text-sm mt-1">Distribuição de produção, expedição e saldo</p>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cultivarData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="cultivar" 
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={12}
              />
              <Tooltip />
              <Legend />
              <Bar dataKey="produzido" fill="#3B82F6" name="Produzido" radius={[2, 2, 0, 0]} />
              <Bar dataKey="expedido" fill="#F59E0B" name="Expedido" radius={[2, 2, 0, 0]} />
              <Bar dataKey="saldo" fill="#10B981" name="Saldo" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default Charts;