import { academicRecordController } from '../controllers/academic-record.controller.js';
import {
  academicRecordListQuerySchema,
  createAcademicRecordBodySchema,
  updateAcademicRecordBodySchema,
} from '../validators/academic-record.validator.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/academic-records endpoints.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createAcademicRecordRouter = (options = {}) =>
  createResourceRouter({
    controller: academicRecordController,
    schemas: {
      listQuery: academicRecordListQuerySchema,
      idParam: idParamSchema,
      createBody: createAcademicRecordBodySchema,
      updateBody: updateAcademicRecordBodySchema,
    },
    guards: options.guards,
  });

export default createAcademicRecordRouter;
