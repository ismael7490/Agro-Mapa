export interface User {
  id: string;
  nome: string;
  sobrenome: string;
  nivel: 'ADMINISTRADOR' | 'USUARIO' | 'VISUALIZADOR';
  ativo: boolean;
  dataUltimoLogin?: string;
  dataCriacao: string;
  accessToken?: string;
}

export interface UserSession {
  user: User | null;
  isAuthenticated: boolean;
  accessGranted: boolean;
}

export interface AccessLink {
  id: string;
  token: string;
  userId: string;
  expiresAt: string;
  used: boolean;
  createdAt: string;
}