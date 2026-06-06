export interface EmployeeData {
  id: number;
  userId: number;
  nationalId: string;
  jobTitle: string;
  basicSalary: number;
  hireDate: string;
  phone?: string;
  address?: string;
  user: {
    id: number;
    fullName: string;
    email: string;
    phone?: string;
    role: string;
    isActive: boolean;
  };
}

export interface EmployeeCreateInput {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: string;
  nationalId: string;
  jobTitle: string;
  basicSalary: number;
  hireDate: string;
  address?: string;
}

export interface EmployeeUpdateInput {
  fullName?: string;
  email?: string;
  phone?: string;
  role?: string;
  isActive?: boolean;
  nationalId?: string;
  jobTitle?: string;
  basicSalary?: number;
  address?: string;
}
