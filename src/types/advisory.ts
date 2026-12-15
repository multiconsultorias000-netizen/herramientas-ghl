export type TabId =
  | 'diagnostico'
  | 'simulador'
  | 'liquidacion'
  | 'resumen'
  | 'reparacion'
  | 'calculadora'
  | 'comisiones'
  | 'metas';

export type EmploymentType = 'Empleado' | 'Independiente' | 'Pensionado' | '';
export type YesNo = 'Sí' | 'No' | '';
export type RateType = 'MV' | 'EA';
export type TermUnit = 'Meses' | 'Años';

export interface ClientProfile {
  companyName: string;
  fullName: string;
  cedula: string;
}

export interface DiagnosticData {
  whatsapp: string;
  entryDate: string;
  advisor: string;
  source: string;
  requestedAmount: number;
  purpose: string;
  creditReportStatus: string;
  employmentType: EmploymentType;
  employmentDetails: string;
  previousCredits: string;
  activeCredits: string;
  hasHouse: YesNo;
  hasCar: YesNo;
}

export interface SimulatorState {
  amount: number;
  interestRate: string;
  rateType: RateType;
  term: string;
  termUnit: TermUnit;
}

export interface LiquidationState {
  totalDebt: number;
  cashPercent: string;
  initialPayment: number;
  installments: string;
}

export interface RepairSelection {
  eliminacionCastigosQty: number;
  aumentoPuntaje: boolean;
  experienciasCrediticias: boolean;
  consultaDatacredito: boolean;
  negociacionCarteras: boolean;
  prescripcionDeudas: boolean;
  levantamientoEmbargo: boolean;
}

export interface SavedCase {
  id: string;
  savedAt: string;
  client: ClientProfile;
  diagnostic: DiagnosticData;
  simulator: SimulatorState;
  liquidation: LiquidationState;
  repair: RepairSelection;
}

export interface CalcHistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'error';
}
