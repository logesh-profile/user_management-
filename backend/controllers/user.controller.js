const User       = require('../models/User.model');
const cloudinary = require('../config/cloudinary');

// Helper — upload buffer to cloudinary
const uploadToCloudinary = (buffer, filename) => {
  return new Promise((resolve, reject) => {
    const ext       = filename.split('.').pop().toLowerCase();
    const public_id = `resume_${Date.now()}`;
    const stream    = cloudinary.uploader.upload_stream(
      { folder: 'user_resumes', resource_type: 'raw', public_id, format: ext },
      (error, result) => { if (error) reject(error); else resolve(result); }
    );
    stream.end(buffer);
  });
};

// @desc    Get own profile
// @route   GET /api/users/profile
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('role', 'name permissions');
    res.json({ success: true, user });
  } catch (error) { next(error); }
};

// @desc    Update own profile
// @route   PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, avatar, age, jobTitle, company, experience } = req.body;

    const updateData = {};
    if (name)                                          updateData.name       = name.trim();
    if (avatar)                                        updateData.avatar     = avatar;
    if (age)                                           updateData.age        = Number(age);
    if (jobTitle)                                      updateData.jobTitle   = jobTitle.trim();
    if (company)                                       updateData.company    = company.trim();
    if (experience !== undefined && experience !== '') updateData.experience = Number(experience);

    // New resume uploaded — upload buffer to cloudinary
    if (req.file) {
      // Delete old resume from cloudinary
      const existingUser = await User.findById(req.user._id);
      if (existingUser?.resume?.publicId) {
        try {
          await cloudinary.uploader.destroy(existingUser.resume.publicId, { resource_type: 'raw' });
        } catch (e) { /* ignore delete errors */ }
      }

      const result = await uploadToCloudinary(req.file.buffer, req.file.originalname);
      updateData.resume = {
        url:        result.secure_url,
        publicId:   result.public_id,
        filename:   req.file.originalname,
        uploadedAt: new Date(),
      };
    }

    // Auto mark profile complete if all fields now present
    const current = await User.findById(req.user._id);
    const merged  = { ...current.toObject(), ...updateData }
    if (merged.age && merged.jobTitle && merged.company &&
        merged.experience !== null && merged.resume?.url) {
      updateData.profileComplete = true;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id, updateData, { new: true, runValidators: true }
    ).populate('role', 'name permissions');

    res.json({ success: true, user });
  } catch (error) { next(error); }
};

// @desc    Change own password
// @route   PUT /api/users/change-password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user    = await User.findById(req.user._id);
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) { next(error); }
};

module.exports = { getProfile, updateProfile, changePassword };