import { HTTP_STATUS } from '../constants/http-status.js';
import { academicRecordService } from '../services/academic-record.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const academicRecordController = Object.freeze({
  list: fromService(academicRecordService.list, { message: 'Academic records retrieved' }),
  getById: fromService(academicRecordService.getById, { message: 'Academic record retrieved' }),
  create: fromService(academicRecordService.create, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Academic record created',
  }),
  update: fromService(academicRecordService.update, { message: 'Academic record updated' }),
});
