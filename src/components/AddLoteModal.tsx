import React, { useState } from 'react';
import { X, Plus, Package } from 'lucide-react';
import { Lote } from '../types/Lote';
import toast from 'react-hot-toast';

interface AddLoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (lote: Omit<Lote, 'id'>) => void;
}

const AddLoteModal: React.FC<AddLoteModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    codigo: '',
    status: 'MATRIZ' as const,
    volumeProduzido: 0,
    expedido: 0,
    rua: 'RUA 1',
    casa: 'CASA 1',
    cultivar: '',
    categoria: '',
    peneira: '',
    dataEntrada: new Date().toISOString().split('T')[0],
    pms: 0,
    tipoEmbalagem: 'SACO' as const,
    peso: 0,
    pesoTotal: 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.codigo || !formData.cultivar || !formData.categoria) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    // Calcular peso total automaticamente
    const pesoTotalCalculado = formData.volumeProduzido * (formData.peso || 0);

    const novoLote: Omit<Lote, 'id'> = {
      ...formData,
      pesoTotal: pesoTotalCalculado,
      saldo: Math.max(0, formData.volumeProduzido - formData.expedido),
      ultimaMovimentacao: formData.dataEntrada,
    };

    onAdd(novoLote);
    toast.success('Lote adicionado com sucesso!');
    
    // Reset form
    setFormData({
      codigo: '',
      status: 'MATRIZ',
      volumeProduzido: 0,
      expedido: 0,
      rua: 'RUA 1',
      casa: 'CASA 1',
      cultivar: '',
      categoria: '',
      peneira: '',
      dataEntrada: new Date().toISOString().split('T')[0],
      pms: 0,
      tipoEmbalagem: 'SACO',
      peso: 0,
      pesoTotal: 0,
    });
    
    onClose();
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Calcular peso automaticamente baseado no PMS (peso = PMS * 5)
      if (field === 'pms') {
        const pms = value || 0;
        newData.peso = pms * 5;
      }
      
      // Recalcular peso total quando volume ou peso mudar
      if (field === 'volumeProduzido' || field === 'peso') {
        const volume = field === 'volumeProduzido' ? value : newData.volumeProduzido;
        const peso = field === 'peso' ? value : (field === 'pms' ? value * 5 : newData.peso);
        newData.pesoTotal = volume * peso;
      }
      
      return newData;
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Plus className="w-6 h-6 text-green-600" />
            Adicionar Novo Lote
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código do Lote *
              </label>
              <input
                type="text"
                value={formData.codigo}
                onChange={(e) => handleChange('codigo', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 1BA1250022"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="MATRIZ">Matriz</option>
                <option value="RESERVA">Reserva</option>
                <option value="CONDENADO">Condenado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cultivar *
              </label>
              <select
                value={formData.cultivar}
                onChange={(e) => handleChange('cultivar', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Selecione o cultivar</option>
                <option value="TMG 7262 IPRO">TMG 7262 IPRO</option>
                <option value="NS 6906 IPRO">NS 6906 IPRO</option>
                <option value="M 5917 IPRO">M 5917 IPRO</option>
                <option value="DM 68i68 RSF IPRO">DM 68i68 RSF IPRO</option>
                <option value="BMX TURBO IPRO">BMX TURBO IPRO</option>
                <option value="NS 7709 IPRO">NS 7709 IPRO</option>
                <option value="TMG 7063 IPRO">TMG 7063 IPRO</option>
                <option value="M 6410 IPRO">M 6410 IPRO</option>
                <option value="DM 66i68 RSF IPRO">DM 66i68 RSF IPRO</option>
                <option value="NS 7000 IPRO">NS 7000 IPRO</option>
                <option value="BMX FORÇA IPRO">BMX FORÇA IPRO</option>
                <option value="AS 3730 IPRO">AS 3730 IPRO</option>
                <option value="P95R51 IPRO">P95R51 IPRO</option>
                <option value="CD 2737 RR">CD 2737 RR</option>
                <option value="BRS 284">BRS 284</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categoria *
              </label>
              <select
                value={formData.categoria}
                onChange={(e) => handleChange('categoria', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Selecione a categoria</option>
                <option value="S1">S1 - Semente Genética</option>
                <option value="S2">S2 - Semente Básica</option>
                <option value="C1">C1 - Semente Certificada 1ª Geração</option>
                <option value="C2">C2 - Semente Certificada 2ª Geração</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Peneira
              </label>
              <select
                value={formData.peneira}
                onChange={(e) => handleChange('peneira', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione a peneira</option>
                <option value="5.0">5.0</option>
                <option value="5.5">5.5</option>
                <option value="6.0">6.0</option>
                <option value="6.5">6.5</option>
                <option value="7.0">7.0</option>
                <option value="7.5">7.5</option>
                <option value="8.0">8.0</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                PMS (Peso de Mil Sementes)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData.pms || ''}
                onChange={(e) => handleChange('pms', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: 150.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Embalagem
              </label>
              <select
                value={formData.tipoEmbalagem}
                onChange={(e) => handleChange('tipoEmbalagem', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="SACO">Saco</option>
                <option value="BIG_BAG">Big Bag</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Peso por Unidade (kg) - Calculado automaticamente
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData.peso || ''}
                readOnly
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                placeholder="Calculado: PMS × 5"
              />
              <p className="text-sm text-gray-500 mt-1">
                Peso calculado automaticamente: PMS × 5 = {((formData.pms || 0) * 5).toFixed(1)} kg
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Volume Produzido
              </label>
              <input
                type="number"
                min="0"
                value={formData.volumeProduzido}
                onChange={(e) => handleChange('volumeProduzido', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="575"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expedido
              </label>
              <input
                type="number"
                min="0"
                max={formData.volumeProduzido}
                value={formData.expedido}
                onChange={(e) => handleChange('expedido', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data de Entrada
              </label>
              <input
                type="date"
                value={formData.dataEntrada}
                onChange={(e) => handleChange('dataEntrada', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rua
              </label>
              <select
                value={formData.rua}
                onChange={(e) => handleChange('rua', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {Array.from({ length: 75 }, (_, i) => {
                  const ruaNum = i + 1;
                  return (
                    <option key={ruaNum} value={`RUA ${ruaNum}`}>
                      RUA {ruaNum}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Casa
              </label>
              <select
                value={formData.casa}
                onChange={(e) => handleChange('casa', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {Array.from({ length: 20 }, (_, i) => (
                  <option key={i + 1} value={`CASA ${i + 1}`}>
                    CASA {i + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Resumo do Lote</h4>
            <div className="text-sm text-blue-800 space-y-1">
              <div><strong>Peso Total:</strong> {formData.pesoTotal?.toLocaleString()} kg</div>
              <div><strong>Saldo Calculado:</strong> {formData.volumeProduzido - formData.expedido} unidades</div>
              <div><strong>Localização:</strong> {formData.rua} - {formData.casa}</div>
              <div><strong>Embalagem:</strong> {formData.tipoEmbalagem === 'SACO' ? 'Saco' : 'Big Bag'}</div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Adicionar Lote
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddLoteModal;