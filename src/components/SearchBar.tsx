import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Lote } from '../types/Lote';

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  ruaFilter: string;
  onRuaFilterChange: (rua: string) => void;
  lotes: Lote[];
}

const SearchBar: React.FC<SearchBarProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  ruaFilter,
  onRuaFilterChange,
  lotes,
}) => {
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [selectedLotes, setSelectedLotes] = React.useState<string[]>([]);
  
  // Filtrar sugestões baseadas no termo de pesquisa
  const suggestions = React.useMemo(() => {
    if (!searchTerm || searchTerm.length < 2) return [];
    
    return lotes
      .filter(lote => 
        lote.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lote.cultivar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lote.categoria?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .slice(0, 8) // Limitar a 8 sugestões
      .map(lote => ({
        id: lote.id,
        codigo: lote.codigo,
        cultivar: lote.cultivar,
        categoria: lote.categoria,
        rua: lote.rua,
        casa: lote.casa
      }));
  }, [searchTerm, lotes]);

  const handleSuggestionClick = (lote: any) => {
    // Adicionar lote aos selecionados se não estiver já
    if (!selectedLotes.includes(lote.codigo)) {
      setSelectedLotes(prev => [...prev, lote.codigo]);
    }
    onSearchChange(lote.codigo);
    setShowSuggestions(false);
  };

  const removeLoteSelection = (codigo: string) => {
    setSelectedLotes(prev => prev.filter(c => c !== codigo));
    // Se for o lote atualmente pesquisado, limpar a pesquisa
    if (searchTerm === codigo) {
      onSearchChange('');
    }
  };

  const clearAllSelections = () => {
    setSelectedLotes([]);
    onSearchChange('');
  };
  return (
    <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 border border-gray-200/50 hover:shadow-3xl transition-all duration-300">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
          <Search className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
            Pesquisar e Filtrar Lotes
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm">Encontre lotes específicos e visualize no mapa</p>
        </div>
      </div>
      
      {/* Lotes Selecionados */}
      {selectedLotes.length > 0 && (
        <div className="mb-4 sm:mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs sm:text-sm font-semibold text-slate-700">Lotes Selecionados:</span>
            <button
              onClick={clearAllSelections}
              className="text-xs text-red-600 hover:text-red-800 font-semibold bg-red-50 px-3 py-1 rounded-lg hover:bg-red-100 transition-colors duration-200"
            >
              Limpar Todos
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedLotes.map(codigo => (
              <div
                key={codigo}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-200"
              >
                <span>{codigo}</span>
                <button
                  onClick={() => removeLoteSelection(codigo)}
                  className="hover:bg-blue-200 rounded-full p-1 transition-colors duration-200"
                >
                  <X className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative" onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}>
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
          <input
            type="text"
            placeholder="Pesquisar lote, cultivar ou categoria..."
            value={searchTerm}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            className="w-full pl-10 sm:pl-14 pr-4 sm:pr-6 py-3 sm:py-4 border border-gray-300 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 bg-slate-50 focus:bg-white shadow-inner focus:shadow-lg text-slate-700 font-medium placeholder-slate-400 text-sm sm:text-base"
          />
          
          {/* Sugestões de Autocomplete */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white/95 backdrop-blur-sm border border-gray-300 rounded-2xl shadow-2xl z-50 mt-2 max-h-48 sm:max-h-64 overflow-y-auto">
              {suggestions.map((suggestion, index) => (
                <div
                  key={suggestion.id}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="p-3 sm:p-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-all duration-200 hover:shadow-md"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-bold text-slate-900 text-sm sm:text-base">{suggestion.codigo}</div>
                      <div className="text-xs sm:text-sm text-slate-600 font-medium truncate">{suggestion.cultivar}</div>
                      <div className="text-xs text-slate-500 font-medium">{suggestion.categoria}</div>
                    </div>
                    <div className="text-xs text-slate-500 font-semibold bg-slate-100 px-2 py-1 rounded-lg whitespace-nowrap">
                      {suggestion.rua} - {suggestion.casa}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="pl-10 sm:pl-14 pr-8 sm:pr-10 py-3 sm:py-4 border border-gray-300 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 focus:bg-white min-w-[120px] sm:min-w-[150px] transition-all duration-300 shadow-inner focus:shadow-lg font-medium text-slate-700 text-sm sm:text-base"
            >
              <option value="">Todos os Status</option>
              <option value="MATRIZ">Matriz</option>
              <option value="RESERVA">Reserva</option>
              <option value="CONDENADO">Condenado</option>
            </select>
          </div>
        </div>
      </div>
      
      {(searchTerm || statusFilter || ruaFilter || selectedLotes.length > 0) && (
        <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row sm:items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 p-3 sm:p-4 rounded-xl border border-blue-200 gap-2 sm:gap-0">
          <div className="text-xs sm:text-sm text-slate-600 font-medium">
            Filtros ativos: {[
              searchTerm && 'Pesquisa', 
              statusFilter && 'Status', 
              selectedLotes.length > 0 && `${selectedLotes.length} lote(s) selecionado(s)`
            ].filter(Boolean).join(', ')}
          </div>
          <button
            onClick={() => {
              onSearchChange('');
              onStatusFilterChange('');
              setSelectedLotes([]);
            }}
            className="text-xs sm:text-sm text-blue-600 hover:text-blue-800 font-semibold bg-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Limpar Filtros
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchBar;