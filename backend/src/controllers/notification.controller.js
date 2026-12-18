import { notificationService } from '../services/notification.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const notificationController = Object.freeze({
  list: fromService(notificationService.list, { message: 'Notifications retrieved' }),
  getById: fromService(notificationService.getById, { message: 'Notification retrieved' }),
});
