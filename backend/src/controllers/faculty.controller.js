import { HTTP_STATUS } from '../constants/http-status.js';
import { facultyService } from '../services/faculty.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const facultyController = Object.freeze({
  list: fromService(facultyService.list, { message: 'Faculty records retrieved' }),
  getById: fromService(facultyService.getById, { message: 'Faculty record retrieved' }),
  create: fromService(facultyService.create, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Faculty record created',
  }),
  update: fromService(facultyService.update, { message: 'Faculty record updated' }),
  remove: fromService(facultyService.remove, { message: 'Faculty record deleted' }),
});
