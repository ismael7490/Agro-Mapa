import React, { useState } from 'react';
import { X, User, Lock, LogIn } from 'lucide-react';
import { User as UserType } from '../types/User';
import toast from 'react-hot-toast';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: UserType) => void;
}

// Usuários pré-cadastrados para demonstração
const USUARIOS_DEMO: UserType[] = [
  {
    id: '1',
    nome: 'Administrador Sistema',
    email: 'admin@empresa.com',
    nivel: 'ADMINISTRADOR',
    ativo: true,
    dataCriacao: '2024-01-01'
  },
  {
    id: '2',
    nome: 'João Silva',
    email: 'joao@empresa.com',
    nivel: 'USUARIO',
    ativo: true,
    dataCriacao: '2024-01-15'
  },
  {
    id: '3',
    nome: 'Maria Santos',
    email: 'maria@empresa.com',
    nivel: 'USUARIO',
    ativo: true,
    dataCriacao: '2024-02-01'
  },
  {
    id: '4',
    nome: 'Pedro Oliveira',
    email: 'pedro@empresa.com',
    nivel: 'VISUALIZADOR',
    ativo: true,
    dataCriacao: '2024-02-10'
  }
];

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simular delay de autenticação
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Buscar usuário por email (senha sempre "123456" para demo)
    const usuario = USUARIOS_DEMO.find(u => u.email === email && u.ativo);
    
    if (usuario && senha === '123456') {
      const usuarioComLogin = {
        ...usuario,
        dataUltimoLogin: new Date().toISOString()
      };
      onLogin(usuarioComLogin);
      toast.success(`Bem-vindo, ${usuario.nome}!`);
      setEmail('');
      setSenha('');
      onClose();
    } else {
      toast.error('Email ou senha incorretos');
    }
    
    setLoading(false);
  };

  const loginRapido = (usuario: UserType) => {
    const usuarioComLogin = {
      ...usuario,
      dataUltimoLogin: new Date().toISOString()
    };
    onLogin(usuarioComLogin);
    toast.success(`Login rápido como ${usuario.nome}`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
              <LogIn className="w-6 h-6 text-white" />
            </div>
            Login do Sistema
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="seu@email.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Senha
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Digite sua senha"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 font-semibold disabled:opacity-50"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        {/* Login Rápido para Demonstração */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Login Rápido (Demo):</h3>
          <div className="space-y-2">
            {USUARIOS_DEMO.map(usuario => (
              <button
                key={usuario.id}
                onClick={() => loginRapido(usuario)}
                className="w-full text-left p-3 bg-white rounded-lg hover:bg-blue-50 transition-colors border border-gray-200 hover:border-blue-300"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium text-gray-900">{usuario.nome}</div>
                    <div className="text-sm text-gray-500">{usuario.email}</div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    usuario.nivel === 'ADMINISTRADOR' ? 'bg-red-100 text-red-800' :
                    usuario.nivel === 'USUARIO' ? 'bg-green-100 text-green-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {usuario.nivel}
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Senha para todos: <strong>123456</strong>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;