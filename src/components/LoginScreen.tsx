import React, { useState } from 'react';
import { User, Lock, LogIn, Wheat, Shield, Eye, Users, AlertCircle } from 'lucide-react';
import { User as UserType } from '../types/User';
import toast from 'react-hot-toast';

interface LoginScreenProps {
  onLogin: (user: UserType) => void;
  hasValidAccess: boolean;
}

// Usuários pré-cadastrados para demonstração
const USUARIOS_DEMO: UserType[] = [
  {
    id: '1',
    nome: 'Administrador',
    sobrenome: 'Sistema',
    nivel: 'ADMINISTRADOR',
    ativo: true,
    dataCriacao: '2024-01-01'
  },
  {
    id: '2',
    nome: 'João',
    sobrenome: 'Silva',
    nivel: 'USUARIO',
    ativo: true,
    dataCriacao: '2024-01-15'
  },
  {
    id: '3',
    nome: 'Maria',
    sobrenome: 'Santos',
    nivel: 'USUARIO',
    ativo: true,
    dataCriacao: '2024-02-01'
  },
  {
    id: '4',
    nome: 'Pedro',
    sobrenome: 'Oliveira',
    nivel: 'VISUALIZADOR',
    ativo: true,
    dataCriacao: '2024-02-10'
  }
];

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, hasValidAccess }) => {
  const [nomeCompleto, setNomeCompleto] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (senha.length < 8) {
      toast.error('A senha deve ter no mínimo 8 caracteres');
      return;
    }
    
    setLoading(true);

    // Simular delay de autenticação
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Buscar usuário por nome completo (senha sempre "12345678" para demo)
    const nomeCompletoLower = nomeCompleto.toLowerCase().trim();
    const usuario = USUARIOS_DEMO.find(u => 
      `${u.nome} ${u.sobrenome}`.toLowerCase() === nomeCompletoLower && u.ativo
    );
    
    if (usuario && senha === '12345678') {
      const usuarioComLogin = {
        ...usuario,
        dataUltimoLogin: new Date().toISOString()
      };
      onLogin(usuarioComLogin);
      toast.success(`Bem-vindo, ${usuario.nome}!`);
    } else {
      toast.error('Nome ou senha incorretos');
    }
    
    setLoading(false);
  };

  const loginRapido = (usuario: UserType) => {
    const usuarioComLogin = {
      ...usuario,
      dataUltimoLogin: new Date().toISOString()
    };
    onLogin(usuarioComLogin);
    toast.success(`Login realizado como ${usuario.nome} ${usuario.sobrenome}`);
  };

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

  // Se não tem acesso válido, mostrar tela de acesso negado
  if (!hasValidAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-6">
        <div className="max-w-md w-full">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20 text-center">
            <div className="p-4 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl inline-block mb-6 shadow-xl">
              <AlertCircle className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Acesso Restrito
            </h2>
            <p className="text-gray-600 text-lg mb-6">
              Você precisa de um link de acesso válido para usar este sistema.
            </p>
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
              <p className="text-red-800 text-sm">
                <strong>Entre em contato com o administrador</strong> para obter um link de acesso autorizado.
              </p>
            </div>
            
            {/* Acesso Master para Administradores */}
            <div className="mt-8 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-200">
              <h3 className="text-lg font-bold text-green-800 mb-3">Acesso Administrador</h3>
              <p className="text-green-700 text-sm mb-4">
                Se você é o administrador do sistema, clique no botão abaixo:
              </p>
              <button
                onClick={() => {
                  const currentUrl = new URL(window.location.href);
                  currentUrl.searchParams.set('master', 'admin');
                  window.location.href = currentUrl.toString();
                }}
                className="w-full py-3 text-white rounded-xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                style={{ background: 'linear-gradient(135deg, #00A249, #00C853)' }}
              >
                🔑 Acesso Master - Administrador
              </button>
            </div>
            
            <div className="text-sm text-gray-500">
              Sistema de Controle de Lotes - Soja Semente
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-6 relative"
      style={{
        backgroundImage: 'url(https://images.pexels.com/photos/4481259/pexels-photo-4481259.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay escuro para melhor legibilidade */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/85 via-blue-900/80 to-indigo-900/85"></div>
      
      <div className="relative z-10 max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* LADO ESQUERDO - Branding */}
        <div className="flex flex-col justify-center items-center text-center lg:text-left space-y-8">
          <div className="space-y-6">
            <div className="flex items-center justify-center lg:justify-start gap-4">
              <div className="p-6 rounded-3xl shadow-2xl transform hover:scale-105 transition-transform duration-300" style={{ background: 'linear-gradient(135deg, #00A249, #00C853)' }}>
                <Wheat className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-4xl lg:text-5xl font-bold text-white mb-2">
                  Controle de Lotes
                </h1>
                <p className="text-xl text-blue-200 font-medium">
                  Soja Semente
                </p>
              </div>
            </div>
            
            <div className="space-y-4 text-blue-100">
              <p className="text-xl font-medium">
                Sistema profissional de gestão e controle de estoque
              </p>
              <p className="text-lg opacity-90">
                Gerencie seus lotes de soja semente com eficiência e precisão
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="text-2xl font-bold text-white mb-1">25+</div>
                <div className="text-blue-200 text-sm">Lotes Ativos</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="text-2xl font-bold text-white mb-1">14K+</div>
                <div className="text-blue-200 text-sm">Unidades</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="text-2xl font-bold text-white mb-1">75</div>
                <div className="text-blue-200 text-sm">Localizações</div>
              </div>
            </div>
          </div>
        </div>

        {/* LADO DIREITO - Login */}
        <div className="flex flex-col justify-center">
          <div className="bg-white/98 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/30">
            <div className="text-center mb-8">
              <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl inline-block mb-4 shadow-xl">
                <LogIn className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Acesso ao Sistema
              </h2>
              <p className="text-gray-600 text-lg">
                Entre com suas credenciais para continuar
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 mb-8">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Nome Completo
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={nomeCompleto}
                    onChange={(e) => setNomeCompleto(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 text-lg"
                    placeholder="Digite seu nome e sobrenome"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Senha (mínimo 8 caracteres)
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    minLength={8}
                    className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 text-lg"
                    placeholder="Digite sua senha (mín. 8 caracteres)"
                    required
                  />
                </div>
                {senha.length > 0 && senha.length < 8 && (
                  <p className="text-red-600 text-sm mt-2">
                    Senha deve ter no mínimo 8 caracteres ({senha.length}/8)
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 text-white rounded-2xl transition-all duration-300 font-semibold text-lg disabled:opacity-50 shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
                style={{ background: 'linear-gradient(135deg, #00A249, #00C853)' }}
              >
                {loading ? 'Entrando...' : 'Entrar no Sistema'}
              </button>
            </form>

            {/* Login Rápido */}
            <div className="border-t border-gray-200 pt-8">
              <div className="flex items-center gap-2 mb-6">
                <Users className="w-5 h-5 text-gray-600" />
                <h3 className="text-lg font-semibold text-gray-700">Login Rápido (Demo)</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {USUARIOS_DEMO.map(usuario => (
                  <button
                    key={usuario.id}
                    onClick={() => loginRapido(usuario)}
                    className="text-left p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl hover:from-green-50 hover:to-emerald-50 transition-all duration-300 border border-gray-200 hover:shadow-lg transform hover:-translate-y-1 group"
                    style={{ '--hover-border-color': '#00A249' } as React.CSSProperties}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-semibold text-gray-900 group-hover:text-green-900 transition-colors">
                        {usuario.nome} {usuario.sobrenome}
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold border ${getNivelColor(usuario.nivel)}`}>
                        {getNivelIcon(usuario.nivel)}
                        {usuario.nivel}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-center text-sm text-gray-500 mt-4 bg-yellow-50 p-3 rounded-xl border border-yellow-200">
                <strong>Senha para todos:</strong> 12345678
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;