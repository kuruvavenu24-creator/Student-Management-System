import { HTTP_STATUS } from '../constants/http-status.js';
import { studentService } from '../services/student.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const studentController = Object.freeze({
  listStudents: fromService(studentService.list, { message: 'Students retrieved' }),
  getStudentById: fromService(studentService.getById, { message: 'Student retrieved' }),
  createStudent: fromService(studentService.create, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Student created',
  }),
  updateStudent: fromService(studentService.update, { message: 'Student updated' }),
  deleteStudent: fromService(studentService.remove, { message: 'Student deleted' }),
});
