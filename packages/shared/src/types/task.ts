export interface TaskData {
  id: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  createdById: number;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: {
    id: number;
    fullName: string;
  };
  assignments: TaskAssignmentData[];
  recurrence?: TaskRecurrenceData;
}

export interface TaskAssignmentData {
  id: number;
  taskId: number;
  userId: number;
  completedAt?: string;
  user: {
    id: number;
    fullName: string;
  };
}

export interface TaskRecurrenceData {
  id: number;
  frequency: string;
  interval: number;
  daysOfWeek?: string;
  nextOccurrence?: string;
  endsAt?: string;
}

export interface TaskCreateInput {
  title: string;
  description?: string;
  priority: string;
  dueDate?: string;
  assigneeIds: number[];
  isRecurring?: boolean;
  recurrence?: {
    frequency: string;
    interval: number;
    daysOfWeek?: string;
    endsAt?: string;
  };
}

export interface TaskUpdateInput {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  dueDate?: string;
}
