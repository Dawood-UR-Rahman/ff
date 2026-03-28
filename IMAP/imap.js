require("dotenv").config();
require("./db");

const Imap = require("imap");
const { simpleParser } = require("mailparser");
const Mailbox = require("./models/Mailbox");
const Message = require("./models/Message");

let imap;

/* ===============================
   CREATE IMAP INSTANCE
================================ */
function createImap() {
  imap = new Imap({
    user: process.env.IMAP_USER,
    password: process.env.IMAP_PASS,
    host: process.env.IMAP_HOST,
    port: 993,
    tls: true,
    tlsOptions: { rejectUnauthorized: false },
    keepalive: {
      interval: 10000,
      idleInterval: 300000,
      forceNoop: true
    }
  });

  imap.once("ready", onReady);
  imap.once("error", onError);
  imap.once("end", reconnect);
  imap.once("close", reconnect);

  imap.connect();
}

/* ===============================
   IMAP READY
================================ */
function onReady() {
  imap.openBox("INBOX", false, err => {
    if (err) {
      console.error("Failed to open inbox:", err);
      return;
    }

    console.log("✅ IMAP connected & INBOX opened");

    // ✅ Fetch unseen ONLY after mailbox is selected
    fetchUnseenEmails();

    // ✅ Listen for new emails AFTER inbox open
    imap.on("mail", fetchUnseenEmails);
  });
}


/* ===============================
   FETCH ONLY UNSEEN EMAILS
================================ */
function fetchUnseenEmails() {
  imap.search(["UNSEEN"], (err, uids) => {
    if (err) {
      console.error("IMAP search error:", err);
      return;
    }

    if (!uids || uids.length === 0) return;

    console.log(`📩 ${uids.length} unseen email(s) found`);

    const fetch = imap.fetch(uids, {
      bodies: "",
      markSeen: true // ✅ MARK AS READ ON SERVER
    });

    fetch.on("message", msg => {
      let uid;

      msg.once("attributes", attrs => {
        uid = attrs.uid;
      });

      msg.on("body", async stream => {
        try {
          const parsed = await simpleParser(stream);
          const toEmail = parsed.to?.value?.[0]?.address;

          if (!toEmail) return;

          // ✅ DEDUPLICATION (CRITICAL)
          const exists = await Message.findOne({ imapUid: uid });
          if (exists) {
            console.log(`⚠️ Duplicate skipped UID: ${uid}`);
            return;
          }

          const mailbox = await Mailbox.findOne({ email: toEmail });
          if (!mailbox) {
            console.log("❌ Mailbox not found:", toEmail);
            return;
          }

          await Message.create({
            imapUid: uid,
            mailboxId: mailbox._id,
            mailboxEmail: mailbox.email,
            from: parsed.from?.value?.[0]?.address || "",
            fromName: parsed.from?.value?.[0]?.name || "",
            to: toEmail,
            subject: parsed.subject || "",
            textBody: parsed.text || "",
            htmlBody: parsed.html || "",
            attachments: parsed.attachments || [],
            isRead: false,
            receivedAt: parsed.date || new Date()
          });

          console.log("✅ Saved email for:", toEmail, "| UID:", uid);
        } catch (e) {
          console.error("Email parse/save error:", e);
        }
      });
    });

    fetch.once("error", err => {
      console.error("Fetch error:", err);
    });
  });
}

/* ===============================
   ERROR HANDLER
================================ */
function onError(err) {
  console.error("❌ IMAP ERROR:", err);
}

/* ===============================
   RECONNECT HANDLER
================================ */
function reconnect() {
  console.log("🔌 IMAP disconnected — reconnecting in 5s");

  try {
    imap.removeAllListeners();
    imap.destroy();
  } catch (e) {}

  setTimeout(createImap, 5000);
}

/* ===============================
   START
================================ */
createImap();

