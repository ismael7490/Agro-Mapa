import React from 'react';
import { User, LogOut, Shield, Eye, Settings } from 'lucide-react';
import { User as UserType } from '../types/User';

interface UserProfileProps {
  user: UserType;
  onLogout: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onLogout }) => {
  const getNivelIcon = (nivel: string) => {
    switch (nivel) {
      case 'ADMINISTRADOR': return <Shield className="w-4 h-4" />;
      case 'USUARIO': return <User className="w-4 h-4" />;
      case 'VISUALIZADOR': return <Eye className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const getNivelColor = (nivel: string) => {
    switch (nivel) {
      case 'ADMINISTRADOR': return 'bg-red-100 text-red-800 border-red-200';
      case 'USUARIO': return 'bg-green-100 text-green-800 border-green-200';
      case 'VISUALIZADOR': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPermissoes = (nivel: string) => {
    switch (nivel) {
      case 'ADMINISTRADOR':
        return ['Criar lotes', 'Editar lotes', 'Excluir lotes', 'Editar expedição', 'Baixa estoque', 'Relatórios'];
      case 'USUARIO':
        return ['Criar lotes', 'Editar lotes', 'Excluir lotes', 'Editar expedição', 'Baixa estoque', 'Relatórios'];
      case 'VISUALIZADOR':
        return ['Visualizar lotes', 'Relatórios'];
      default:
        return [];
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">{user.nome} {user.sobrenome}</h3>
            <p className="text-sm text-gray-600">{user.nivel}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold border ${getNivelColor(user.nivel)}`}>
            {getNivelIcon(user.nivel)}
            {user.nivel}
          </span>
          
          <button
            onClick={onLogout}
            className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300 hover:scale-110"
            title="Sair do Sistema"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
          <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Permissões do Usuário
          </h4>
          <div className="space-y-1">
            {getPermissoes(user.nivel).map((permissao, index) => (
              <div key={index} className="flex items-center gap-2 text-sm text-blue-800">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                {permissao}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl p-4 border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-2">Informações da Sessão</h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div>
              <strong>Último Login:</strong> {user.dataUltimoLogin ? 
                new Date(user.dataUltimoLogin).toLocaleString('pt-BR') : 
                'Primeiro acesso'
              }
            </div>
            <div>
              <strong>Conta Criada:</strong> {new Date(user.dataCriacao).toLocaleDateString('pt-BR')}
            </div>
            <div className="flex items-center gap-2">
              <strong>Status:</strong>
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Ativo
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;