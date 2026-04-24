import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 5174;
const messagesDir = path.join(__dirname, "messages");
const attachmentsDir = path.join(messagesDir, "attachments");

app.use("/attachments", express.static(attachmentsDir));

function asArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.emails)) return payload.emails;
  if (Array.isArray(payload.messages)) return payload.messages;
  return [];
}

function normalizeAttachment(attachment) {
  if (typeof attachment === "string") {
    return {
      name: path.basename(attachment),
      url: `/attachments/${attachment.replace(/^attachments[\\/]/, "")}`
    };
  }

  const rawPath = attachment.path || attachment.url || attachment.file || "";
  return {
    ...attachment,
    name: attachment.name || path.basename(rawPath),
    url: rawPath.startsWith("http")
      ? rawPath
      : `/attachments/${rawPath.replace(/^attachments[\\/]/, "")}`
  };
}

function normalizeMessage(message, sourceFile, index) {
  const conversation = Array.isArray(message.conversation) ? message.conversation : [];
  const attachments = Array.isArray(message.attachments)
    ? message.attachments.map(normalizeAttachment)
    : [];

  return {
    id: message.id || `${sourceFile}-${index}`,
    from: message.from || message.sender || "unknown@example.test",
    to: message.to || "you@example.test",
    subject: message.subject || "(no subject)",
    body: message.body || message.text || "",
    date: message.date || message.timestamp || "",
    unread: Boolean(message.unread),
    attachments,
    conversation: conversation.map((item, itemIndex) => ({
      id: item.id || `${sourceFile}-${index}-thread-${itemIndex}`,
      from: item.from || item.sender || message.from || "unknown@example.test",
      to: item.to || "",
      body: item.body || item.text || "",
      date: item.date || item.timestamp || "",
      attachments: Array.isArray(item.attachments)
        ? item.attachments.map(normalizeAttachment)
        : []
    }))
  };
}

app.get("/api/messages", async (_req, res) => {
  try {
    await fs.mkdir(messagesDir, { recursive: true });
    const files = await fs.readdir(messagesDir);
    const jsonFiles = files.filter((file) => file.toLowerCase().endsWith(".json"));
    const loaded = await Promise.all(
      jsonFiles.map(async (file) => {
        const content = await fs.readFile(path.join(messagesDir, file), "utf8");
        const parsed = JSON.parse(content);
        return asArray(parsed).map((message, index) => normalizeMessage(message, file, index));
      })
    );

    res.json({
      count: loaded.flat().length,
      messages: loaded.flat().sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    });
  } catch (error) {
    res.status(500).json({
      error: "Unable to load messages",
      details: error.message
    });
  }
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
}

app.listen(port, () => {
  console.log(`Simulated Mail API listening on http://127.0.0.1:${port}`);
});
