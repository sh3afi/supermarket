export enum Role {
  ADMIN = 'ADMIN',
  HR = 'HR',
  SUPERVISOR = 'SUPERVISOR',
  CASHIER = 'CASHIER',
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  UNDER_REVIEW = 'UNDER_REVIEW',
  COMPLETED = 'COMPLETED',
}

export enum AttendanceType {
  CLOCK_IN = 'CLOCK_IN',
  CLOCK_OUT = 'CLOCK_OUT',
}

export enum ShiftStatus {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum RecurrenceFrequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
}

export enum NotificationType {
  TASK_ASSIGNED = 'TASK_ASSIGNED',
  TASK_DUE = 'TASK_DUE',
  SHIFT_REMINDER = 'SHIFT_REMINDER',
  RECONCILIATION_ALERT = 'RECONCILIATION_ALERT',
  CASH_DROP = 'CASH_DROP',
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
}

export enum TransactionType {
  SALE = 'SALE',
  REFUND = 'REFUND',
  DROP = 'DROP',
  PAYOUT = 'PAYOUT',
}

export enum PayrollStatus {
  PENDING = 'PENDING',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}

export enum DeductionType {
  ABSENCE = 'ABSENCE',
  DELAY = 'DELAY',
  OVERTIME = 'OVERTIME',
  BONUS = 'BONUS',
  LOAN = 'LOAN',
}
