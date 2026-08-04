import api from './api';
import type { InterventionCommandCenter } from '../types';

export const interventionService = {
  getCommandCenter: () => api.get<InterventionCommandCenter>('/interventions/command-center'),
  notifyStudent: (studentId: number, message?: string) =>
    api.post<{ notificationId: number; message: string }>(
      `/interventions/students/${studentId}/notify`,
      message ? { message } : {},
    ),
};
