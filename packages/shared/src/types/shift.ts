export interface ShiftData {
  id: number;
  name: string;
  nameAr: string;
  startTime: string;
  endTime: string;
  lateGrace: number;
}

export interface ShiftAssignmentData {
  id: number;
  userId: number;
  shiftId: number;
  startDate: string;
  endDate?: string;
  shift: ShiftData;
  user: {
    id: number;
    fullName: string;
  };
}

export interface AttendanceData {
  id: number;
  userId: number;
  type: string;
  timestamp: string;
  ipAddress?: string;
  latitude?: number;
  longitude?: number;
  isOfflineSync: boolean;
  user: {
    fullName: string;
  };
}
