import React from 'react';
import { Package, TrendingDown, TrendingUp } from 'lucide-react';
import { Lote } from '../types/Lote';
import Charts from './Charts';

interface DashboardProps {
  lotes: Lote[];
  onNavigateToLotes?: () => void;
  onOpenRelatorios?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ lotes }) => {
  // Calcular totais
  const totalProduzido = lotes.reduce((acc, lote) => acc + lote.volumeProduzido, 0);
  const totalExpedido = lotes.reduce((acc, lote) => acc + lote.expedido, 0);
  const totalSaldo = lotes.reduce((acc, lote) => acc + lote.saldo, 0);

  return (
    <div className="space-y-6">
      {/* Cards de Totais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-200/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Produzido</p>
              <p className="text-3xl font-bold text-blue-700">{totalProduzido.toLocaleString()}</p>
              <p className="text-sm text-gray-500">unidades</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg">
              <Package className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-200/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Expedido</p>
              <p className="text-3xl font-bold text-orange-700">{totalExpedido.toLocaleString()}</p>
              <p className="text-sm text-gray-500">unidades</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg">
              <TrendingDown className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-gray-200/50 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Saldo Total</p>
              <p className="text-3xl font-bold text-green-700">{totalSaldo.toLocaleString()}</p>
              <p className="text-sm text-gray-500">unidades</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <Charts lotes={lotes} />
    </div>
  );
};

export default Dashboard;