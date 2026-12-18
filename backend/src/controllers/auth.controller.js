import { authService } from '../services/auth.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const authController = Object.freeze({
  login: fromService(authService.login, { message: 'Authentication completed' }),
  logout: fromService(authService.logout, { message: 'Logged out' }),
  getCurrentUser: fromService(authService.getCurrentUser, {
    message: 'Current user profile retrieved',
  }),
  changePassword: fromService(authService.changePassword, { message: 'Password updated' }),
});
