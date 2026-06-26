const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ['admin', 'moderator', 'user'],
    },
    permissions: [{ type: String }],
    // e.g. ['read:users', 'update:users', 'delete:users']
  },
  { timestamps: true }
);

module.exports = mongoose.model('Role', roleSchema);
