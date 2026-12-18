import { HTTP_STATUS } from '../constants/http-status.js';
import { departmentService } from '../services/department.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const departmentController = Object.freeze({
  list: fromService(departmentService.list, { message: 'Departments retrieved' }),
  getById: fromService(departmentService.getById, { message: 'Department retrieved' }),
  create: fromService(departmentService.create, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Department created',
  }),
  update: fromService(departmentService.update, { message: 'Department updated' }),
  remove: fromService(departmentService.remove, { message: 'Department deleted' }),
});
