import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  Image,
  Inbox,
  Mail,
  MailOpen,
  Menu,
  MoreVertical,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  Star,
  Trash2
} from "lucide-react";

const currentUser = "you@example.test";

function displayName(address = "") {
  const [name] = address.split("@");
  return name
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase()) || address;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function isImageAttachment(attachment) {
  const target = `${attachment.type || ""} ${attachment.name || ""} ${attachment.url || ""}`;
  return /image|\.png|\.jpe?g|\.gif|\.webp|\.svg/i.test(target);
}

function AttachmentList({ attachments = [] }) {
  if (!attachments.length) return null;

  return (
    <div className="attachments">
      {attachments.map((attachment, index) => (
        <a
          className="attachment"
          href={attachment.url}
          key={`${attachment.url}-${index}`}
          target="_blank"
          rel="noreferrer"
        >
          {isImageAttachment(attachment) ? (
            <img src={attachment.url} alt={attachment.name || "Attachment"} />
          ) : (
            <span className="attachmentIcon">
              <Paperclip size={20} />
            </span>
          )}
          <span>{attachment.name || "Attachment"}</span>
        </a>
      ))}
    </div>
  );
}

function MessageBubble({ message, lead }) {
  const isUser = message.from === currentUser;

  return (
    <article className={`messageBubble ${isUser ? "fromUser" : ""}`}>
      <div className="avatar" aria-hidden="true">
        {displayName(message.from).slice(0, 1)}
      </div>
      <div className="bubbleContent">
        <div className="bubbleMeta">
          <strong>{lead || displayName(message.from)}</strong>
          <span>{formatDate(message.date)}</span>
        </div>
        <p>{message.body}</p>
        <AttachmentList attachments={message.attachments} />
      </div>
    </article>
  );
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <button className="composeButton">
        <Send size={18} />
        Compose
      </button>
      <nav>
        <a className="active" href="#inbox">
          <Inbox size={18} />
          Inbox
        </a>
        <a href="#starred">
          <Star size={18} />
          Starred
        </a>
        <a href="#sent">
          <Send size={18} />
          Sent
        </a>
        <a href="#archive">
          <Archive size={18} />
          Archive
        </a>
        <a href="#trash">
          <Trash2 size={18} />
          Trash
        </a>
      </nav>
    </aside>
  );
}

function InboxRow({ message, selected, onClick }) {
  return (
    <button className={`inboxRow ${selected ? "selected" : ""}`} onClick={onClick}>
      <span className={`statusDot ${message.unread ? "unread" : ""}`} />
      <span className="sender">{displayName(message.from)}</span>
      <span className="subject">{message.subject}</span>
      <span className="preview">{message.body}</span>
      {message.attachments.length > 0 && <Paperclip className="paperclip" size={16} />}
      <span className="date">{formatDate(message.date)}</span>
    </button>
  );
}

function DetailPane({ message }) {
  if (!message) {
    return (
      <section className="emptyState">
        <MailOpen size={42} />
        <h2>No messages yet</h2>
        <p>Add JSON files to the messages folder and refresh the inbox.</p>
      </section>
    );
  }

  const thread = message.conversation.length
    ? message.conversation
    : [
        {
          ...message,
          id: `${message.id}-body`
        }
      ];

  return (
    <section className="detailPane">
      <div className="detailToolbar">
        <div>
          <h1>{message.subject}</h1>
          <p>
            {displayName(message.from)} <span>{message.from}</span>
          </p>
        </div>
        <div className="toolbarActions">
          <button title="Archive">
            <Archive size={18} />
          </button>
          <button title="Mark unread">
            <Mail size={18} />
          </button>
          <button title="More">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>

      <div className="thread">
        {thread.map((item, index) => (
          <MessageBubble
            key={item.id || index}
            message={item}
            lead={index === 0 ? displayName(item.from) : undefined}
          />
        ))}
      </div>
    </section>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadMessages() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/messages");
      if (!response.ok) throw new Error(`Request failed with ${response.status}`);
      const payload = await response.json();
      setMessages(payload.messages || []);
      setSelectedId((current) => current || payload.messages?.[0]?.id || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMessages();
  }, []);

  const filteredMessages = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return messages;
    return messages.filter((message) =>
      [message.from, message.subject, message.body].join(" ").toLowerCase().includes(needle)
    );
  }, [messages, query]);

  const selectedMessage =
    filteredMessages.find((message) => message.id === selectedId) || filteredMessages[0];

  return (
    <div className="appShell">
      <header className="topbar">
        <div className="brand">
          <button className="iconButton" title="Menu">
            <Menu size={20} />
          </button>
          <div className="mailLogo">
            <Mail size={24} />
          </div>
          <span>Simulated Mail</span>
        </div>
        <label className="searchBox">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search mail"
          />
        </label>
        <button className="iconButton" title="Refresh" onClick={loadMessages}>
          <RefreshCw size={19} className={loading ? "spinning" : ""} />
        </button>
      </header>

      <Sidebar />

      <main className="mailLayout">
        <section className="messageList">
          <div className="listHeader">
            <div>
              <h2>Inbox</h2>
              <p>{filteredMessages.length} messages</p>
            </div>
            <Image size={19} />
          </div>

          {error && <div className="notice">Unable to load messages: {error}</div>}
          {loading && <div className="notice">Loading messages...</div>}

          <div className="rows">
            {filteredMessages.map((message) => (
              <InboxRow
                key={message.id}
                message={message}
                selected={selectedMessage?.id === message.id}
                onClick={() => setSelectedId(message.id)}
              />
            ))}
          </div>
        </section>

        <DetailPane message={selectedMessage} />
      </main>
    </div>
  );
}
