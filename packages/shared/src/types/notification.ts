export interface NotificationData {
  id: number;
  userId: number;
  taskId?: number;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  task?: {
    id: number;
    title: string;
  };
}
