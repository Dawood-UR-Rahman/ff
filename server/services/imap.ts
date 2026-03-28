
import Imap from "imap";
import { simpleParser, ParsedMail } from "mailparser";
import { ImapSettings, Mailbox, Message } from "../models/index";

let imapClient: Imap | null = null;
let inboxOpen = false;
let isConnected = false;
let reconnectTimer: NodeJS.Timeout | null = null;

const RECONNECT_DELAY = 10_000; // 30 seconds

/**
 * Initialize the IMAP connection
 */
export async function initializeImap(): Promise<boolean> {
  try {
    const settings = await ImapSettings.findOne({ isActive: true });
    if (!settings) {
      console.error("❌ No active IMAP settings found in database");
      return false;
    }

    if (imapClient && isConnected) {
      console.log("ℹ️ IMAP already connected");
      return true;
    }

    imapClient = new Imap({
      user: settings.user,
      password: settings.password,
      host: settings.host,
      port: settings.port,
      tls: settings.tls,
      tlsOptions: { rejectUnauthorized: false },
      keepalive: {
        interval: 10000,
        idleInterval: 300_000,
        forceNoop: true,
      },
    });

    return new Promise((resolve) => {
      imapClient!.once("ready", () => {
        console.log("✅ IMAP connected (IDLE ready)");
        isConnected = true;
        openInbox();
        resolve(true);
      });

      imapClient!.once("error", (err) => {
        console.error("❌ IMAP error:", err);
        isConnected = false;
        scheduleReconnect();
        resolve(false);
      });

      imapClient!.once("end", () => {
        console.warn("⚠️ IMAP connection ended");
        isConnected = false;
        scheduleReconnect();
      });

      imapClient!.connect();
    });
  } catch (error) {
    console.error("❌ IMAP initialization failed:", error);
    return false;
  }
}

/**
 * Open INBOX and setup "mail" event
 */
function openInbox(): void {
  if (!imapClient || inboxOpen) return;

  imapClient.openBox("INBOX", false, (err) => {
    if (err) {
      console.error("❌ Error opening inbox:", err);
      return;
    }

    inboxOpen = true;
    console.log("📂 INBOX opened");

    // Listen for new emails
    imapClient!.on("mail", () => {
      console.log("📩 New mail event received");
      fetchNewEmails();
    });

    // Initial fetch
    fetchNewEmails();
  });
}

/**
 * Fetch unseen emails from INBOX
 */
export async function fetchNewEmails(): Promise<void> {
  if (!imapClient || !isConnected || !inboxOpen) return;

  try {
    imapClient.search(["UNSEEN"], (searchErr, results) => {
      if (searchErr) {
        console.error("❌ Error searching emails:", searchErr);
        return;
      }

      if (!results || results.length === 0) {
        return; // No new emails
      }

      const fetcher = imapClient!.fetch(results, {
        bodies: "",
        markSeen: true,
      });

      fetcher.on("message", (msg) => {
        msg.on("body", async (stream) => {
          try {
            const parsed = await simpleParser(stream);
            await processEmail(parsed);
          } catch (err) {
            console.error("❌ Error parsing email:", err);
          }
        });
      });

      fetcher.once("error", (fetchErr) => {
        console.error("❌ Fetch error:", fetchErr);
      });

      fetcher.once("end", () => {
        console.log(`✅ Processed ${results.length} new emails`);
      });
    });
  } catch (error) {
    console.error("❌ Error fetching emails:", error);
  }
}

/**
 * Process a parsed email and save to MongoDB
 */
async function processEmail(parsed: ParsedMail): Promise<void> {
  try {
    const toAddresses = Array.isArray(parsed.to)
      ? parsed.to.flatMap((t) => t.value.map((v) => v.address))
      : parsed.to?.value.map((v) => v.address) || [];

    for (const toAddress of toAddresses) {
      if (!toAddress) continue;

      const mailbox = await Mailbox.findOne({ email: toAddress.toLowerCase() });
      if (!mailbox) continue;

      const fromAddress = parsed.from?.value[0];

      const message = new Message({
        mailboxId: mailbox._id,
        mailboxEmail: mailbox.email,
        from: fromAddress?.address || "unknown@unknown.com",
        fromName: fromAddress?.name,
        to: toAddress,
        subject: parsed.subject || "(No Subject)",
        textBody: parsed.text,
        htmlBody: parsed.html || undefined,
        attachments: parsed.attachments?.map((att) => ({
          filename: att.filename || "attachment",
          contentType: att.contentType,
          size: att.size,
        })),
        receivedAt: parsed.date || new Date(),
      });

      await message.save();
      console.log(`💾 Saved email to mailbox: ${mailbox.email}`);
    }
  } catch (error) {
    console.error("❌ Error processing email:", error);
  }
}

/**
 * Schedule a reconnect after a delay
 */
function scheduleReconnect(): void {
  if (reconnectTimer) return;

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;
    inboxOpen = false;
    console.log("🔄 Reconnecting IMAP...");
    await initializeImap();
  }, RECONNECT_DELAY);
}

/**
 * Test IMAP credentials without opening INBOX
 */
export async function testImapConnection(): Promise<boolean> {
  try {
    const settings = await ImapSettings.findOne({ isActive: true });
    if (!settings) return false;

    const testClient = new Imap({
      user: settings.user,
      password: settings.password,
      host: settings.host,
      port: settings.port,
      tls: settings.tls,
      tlsOptions: { rejectUnauthorized: false },
    });

    return new Promise((resolve) => {
      testClient.once("ready", () => {
        testClient.end();
        resolve(true);
      });

      testClient.once("error", (err) => {
        console.error("❌ IMAP test error:", err);
        resolve(false);
      });

      testClient.connect();
    });
  } catch {
    return false;
  }
}

/**
 * Disconnect IMAP client safely
 */
export function disconnectImap(): void {
  if (imapClient) {
    imapClient.removeAllListeners();
    imapClient.end();
  }
  isConnected = false;
  inboxOpen = false;
}

