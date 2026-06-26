const express = require('express');
const router  = express.Router();
const {
  getAllUsers, getStats, getActiveUsers,
  getLoginHistory, getUserById, updateUser, deleteUser
} = require('../controllers/admin.controller');
const { protect }        = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/rbac.middleware');

router.use(protect, authorizeRoles('admin'));

router.get('/stats',              getStats);
router.get('/active-users',       getActiveUsers);
router.get('/users',              getAllUsers);
router.get('/users/:id',          getUserById);
router.get('/users/:id/history',  getLoginHistory);
router.put('/users/:id',          updateUser);
router.delete('/users/:id',       deleteUser);

module.exports = router;