const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema(
  {
    // Mailbox reference
    mailboxId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "mailboxes",
      index: true
    },

    mailboxEmail: {
      type: String,
      index: true
    },

    // 🔥 IMPORTANT: IMAP UID (NO DUPLICATES)
    imapUid: {
      type: Number,
      required: true,
      unique: true,
      index: true
    },

    from: String,
    fromName: String,
    to: String,
    subject: String,

    textBody: String,
    htmlBody: String,

    attachments: {
      type: Array,
      default: []
    },

    isRead: {
      type: Boolean,
      default: false
    },

    receivedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("messages", MessageSchema);

