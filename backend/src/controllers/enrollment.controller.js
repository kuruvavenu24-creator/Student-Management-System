import { HTTP_STATUS } from '../constants/http-status.js';
import { enrollmentService } from '../services/enrollment.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const enrollmentController = Object.freeze({
  list: fromService(enrollmentService.list, { message: 'Enrollments retrieved' }),
  getById: fromService(enrollmentService.getById, { message: 'Enrollment retrieved' }),
  create: fromService(enrollmentService.create, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Enrollment created',
  }),
  update: fromService(enrollmentService.update, { message: 'Enrollment updated' }),
  remove: fromService(enrollmentService.remove, { message: 'Enrollment removed' }),
});
