const mongoose = require("mongoose");

const MailboxSchema = new mongoose.Schema({
  email: String,
  domain: String,
  isPublic: Boolean,
  expiresAt: Date,
}, { timestamps: true });

module.exports = mongoose.model("mailboxes", MailboxSchema);
