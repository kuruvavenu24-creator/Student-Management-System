import { HTTP_STATUS } from '../constants/http-status.js';
import { courseService } from '../services/course.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const courseController = Object.freeze({
  list: fromService(courseService.list, { message: 'Courses retrieved' }),
  getById: fromService(courseService.getById, { message: 'Course retrieved' }),
  create: fromService(courseService.create, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Course created',
  }),
  update: fromService(courseService.update, { message: 'Course updated' }),
  remove: fromService(courseService.remove, { message: 'Course deleted' }),
});
