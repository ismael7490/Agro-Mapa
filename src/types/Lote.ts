export interface Lote {
  id: string;
  codigo: string;
  status: 'MATRIZ' | 'CONDENADO' | 'RESERVA';
  volumeProduzido: number;
  expedido: number;
  saldo: number;
  rua: string;
  casa: string;
  cultivar: string;
  categoria?: string;
  peneira?: string;
  pms?: number;
  tipoEmbalagem?: 'SACO' | 'BIG_BAG';
  peso?: number;
  pesoTotal?: number;
  dataEntrada?: string;
  ultimaMovimentacao?: string;
  ultimoUsuarioEdicao?: string;
  dataUltimaEdicao?: string;
}

export interface MovimentacaoEstoque {
  loteId: string;
  tipo: 'ENTRADA' | 'SAIDA';
  quantidade: number;
  data: string;
  observacoes?: string;
  usuario?: string;
}