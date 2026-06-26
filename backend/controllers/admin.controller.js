const User = require('../models/User.model');
const Role = require('../models/Role.model');

// @desc    Get all users with real stats
// @route   GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '', role = '', status = '' } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { name:  { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (status === 'active')   query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (role) {
      const roleDoc = await Role.findOne({ name: role });
      if (roleDoc) query.role = roleDoc._id;
    }

    const users = await User.find(query)
      .populate('role', 'name')
      .select('-password -refreshToken -loginHistory')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ lastSeen: -1 });

    const total = await User.countDocuments(query);

    res.json({
      success: true, users,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) { next(error) }
};

// @desc    Get dashboard stats — all real
// @route   GET /api/admin/stats
const getStats = async (req, res, next) => {
  try {
    const ONLINE_THRESHOLD = new Date(Date.now() - 5 * 60 * 1000); // 5 min ago = online

    const [total, active, online, admins, newToday] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ lastSeen: { $gte: ONLINE_THRESHOLD } }),
      User.countDocuments({ role: await Role.findOne({ name: 'admin' }).then(r => r?._id) }),
      User.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
    ]);

    res.json({ success: true, stats: { total, active, online, admins, newToday } });
  } catch (error) { next(error) }
};

// @desc    Get currently active users (seen in last 5 min)
// @route   GET /api/admin/active-users
const getActiveUsers = async (req, res, next) => {
  try {
    const threshold = new Date(Date.now() - 5 * 60 * 1000);
    const users = await User.find({ lastSeen: { $gte: threshold } })
      .populate('role', 'name')
      .select('name email lastSeen isOnline role avatar')
      .sort({ lastSeen: -1 })
      .limit(20);

    res.json({ success: true, activeUsers: users, count: users.length });
  } catch (error) { next(error) }
};

// @desc    Get login history for a user
// @route   GET /api/admin/users/:id/history
const getLoginHistory = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name email loginHistory loginCount lastSeen')
      .lean();
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) { next(error) }
};

// @desc    Get single user
// @route   GET /api/admin/users/:id
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('role', 'name permissions')
      .select('-password -refreshToken');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) { next(error) }
};

// @desc    Update user role or status
// @route   PUT /api/admin/users/:id
const updateUser = async (req, res, next) => {
  try {
    const { roleName, isActive } = req.body;
    const updateData = {};
    if (roleName) {
      const role = await Role.findOne({ name: roleName });
      if (!role) return res.status(400).json({ message: 'Role not found' });
      updateData.role = role._id;
    }
    if (typeof isActive === 'boolean') updateData.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('role', 'name permissions');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) { next(error) }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot delete your own account' });
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) { next(error) }
};

module.exports = { getAllUsers, getStats, getActiveUsers, getLoginHistory, getUserById, updateUser, deleteUser };