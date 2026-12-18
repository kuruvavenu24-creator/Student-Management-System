import { Router } from 'express';
import { validateRequest } from '../middleware/validate.middleware.js';

/**
 * Create a standardized REST router from controller handlers, Zod schemas, and optional route guards.
 * Eliminates repetitive endpoint wiring across CRUD resource modules.
 * @param {object} config
 * @param {object} config.controller
 * @param {object} [config.schemas]
 * @param {object} [config.guards]
 * @returns {import('express').Router}
 */
export const createResourceRouter = ({ controller, schemas = {}, guards = {} }) => {
  const router = Router();

  const register = (method, path, handler, schema, extraGuards = []) => {
    if (!handler) {
      return;
    }

    const middlewares = [...extraGuards];
    if (schema) {
      middlewares.push(validateRequest(schema));
    }
    router[method](path, ...middlewares, handler);
  };

  register('get', '/', controller.list, { query: schemas.listQuery }, guards.list);
  register('get', '/:id', controller.getById, { params: schemas.idParam }, guards.getById);
  register('post', '/', controller.create, { body: schemas.createBody }, guards.create);
  register(
    'put',
    '/:id',
    controller.update,
    { params: schemas.idParam, body: schemas.updateBody },
    guards.update
  );
  register('delete', '/:id', controller.remove, { params: schemas.idParam }, guards.remove);

  return router;
};
