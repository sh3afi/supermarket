export interface SalaryAdvanceData {
  id: number;
  employeeId: number;
  amount: number;
  date: string;
  issuedById: number;
  reason?: string;
  status: string;
  payrollId?: number;
  createdAt: string;
  employee: {
    id: number;
    user: { id: number; fullName: string };
  };
  issuedBy: { id: number; fullName: string };
  payroll?: { id: number; month: number; year: number };
}

export interface SalaryAdvanceCreateInput {
  employeeId: number;
  amount: number;
  date?: string;
  reason?: string;
}
