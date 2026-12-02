export type TipoDocumento = 'CPF' | 'PASSAPORTE';
export type PerfilHospede = 'REGULAR' | 'VIP' | 'INCOGNITO' | 'RED_FLAG';
export type StatusQuarto = 'DISPONIVEL' | 'OCUPADO' | 'MANUTENCAO' | 'LIMPEZA';
export type StatusReserva = 'CONFIRMADA' | 'EM_ESTADIA' | 'CONCLUIDA' | 'CANCELADA' | 'NO_SHOW';
export type PoliticaReembolso = 'NAO_REEMBOLSAVEL' | 'REEMBOLSO_TOTAL' | 'REEMBOLSO_PARCIAL';
export type FormaPagamento = 'CARTAO' | 'PIX' | 'DINHEIRO';
export type StatusPagamento = 'PENDENTE' | 'PAGO' | 'REEMBOLSADO';

export interface Hospede {
  idHospede?: number;
  nome: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  dataNascimento: string;
  telefone?: string;
  email?: string;
  endereco: string;
  perfil: PerfilHospede;
  restricoesAlimentares?: string;
  observacoes?: string;
  idade?: number;
  menorDeIdade?: boolean;
}

export interface Quarto {
  idQuarto?: number;
  numero: string;
  tipo: string;
  capacidade: number;
  valorDiaria: number;
  status: StatusQuarto;
}

export interface Reserva {
  idReserva: number;
  hospede: Hospede;
  quarto: Quarto;
  dataEntrada: string;
  dataSaida: string;
  valor: number;
  politicaReembolso: PoliticaReembolso;
  status: StatusReserva;
  dataCheckin?: string;
  dataCheckout?: string;
}

export interface Consumo {
  idConsumo: number;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
}

export interface Pagamento {
  idPagamento: number;
  formaPagamento: FormaPagamento;
  valor: number;
  status: StatusPagamento;
  dataPagamento?: string;
}

export interface FaturaResumo {
  idFatura: number;
  idReserva: number;
  nomeHospede: string;
  numeroQuarto: string;
  valorDiarias: number;
  valorConsumos: number;
  taxas: number;
  desconto: number;
  valorTotal: number;
  totalPago: number;
  saldoPendente: number;
  dataEmissao: string;
  consumos: Consumo[];
  pagamentos: Pagamento[];
}
