import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, MessageCircle, Send } from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGetMessages, usePostMessage } from "./hooks/useQueries";
import type { Message } from "./hooks/useQueries";

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatTime(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000; // nanoseconds → ms
  const date = new Date(ms);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function dedupeMessages(messages: Message[]): Message[] {
  const seen = new Set<string>();
  return messages
    .filter((m) => {
      const key = m.id.toString();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => Number(a.timestamp - b.timestamp));
}

// ─── Username Screen ─────────────────────────────────────────────────────────

function UsernameScreen({
  onEnter,
}: {
  onEnter: (username: string) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Please enter a username");
      return;
    }
    if (trimmed.length < 2) {
      setError("Username must be at least 2 characters");
      return;
    }
    if (trimmed.length > 20) {
      setError("Username must be 20 characters or less");
      return;
    }
    onEnter(trimmed);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        <Card className="rounded-2xl shadow-xl border-border overflow-hidden">
          {/* Header */}
          <div className="bg-bubble-user px-6 py-8 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
              <MessageCircle className="w-7 h-7 text-white" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">
              Chat App
            </h1>
            <p className="text-white/80 text-sm text-center">
              Join the conversation — pick a username to get started
            </p>
          </div>

          {/* Form */}
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="username-input"
                  className="text-sm font-semibold text-foreground"
                >
                  Your username
                </label>
                <Input
                  id="username-input"
                  data-ocid="username.input"
                  placeholder="e.g. CoolUser42"
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value);
                    if (error) setError("");
                  }}
                  autoFocus
                  autoComplete="username"
                  maxLength={20}
                  className="h-11 rounded-xl border-border focus-visible:ring-bubble-user"
                />
                <AnimatePresence>
                  {error && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-xs text-destructive font-medium"
                      data-ocid="username.error_state"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <Button
                type="submit"
                data-ocid="username.submit_button"
                className="h-11 rounded-xl bg-bubble-user text-bubble-user-fg hover:opacity-90 font-semibold text-base w-full transition-opacity"
              >
                Enter Chat
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-4">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Built with love using caffeine.ai
          </a>
        </p>
      </motion.div>
    </div>
  );
}

// ─── Message Bubble ───────────────────────────────────────────────────────────

function MessageBubble({
  message,
  username,
  index,
}: {
  message: Message;
  username: string;
  index: number;
}) {
  const isOwn = message.sender === username;
  const isSystem = message.sender === "system";
  const isBot = message.sender === "bot";

  const bubbleVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.25,
        ease: [0.25, 0.1, 0.25, 1],
        delay: index * 0.03,
      },
    },
  };

  if (isSystem) {
    return (
      <motion.div
        key={message.id.toString()}
        variants={bubbleVariants}
        initial="hidden"
        animate="visible"
        className="flex justify-center"
        data-ocid={`chat.item.${index + 1}`}
      >
        <div className="bg-bubble-system text-bubble-system-fg px-4 py-1.5 rounded-full text-xs font-medium max-w-xs text-center">
          {message.text}
        </div>
      </motion.div>
    );
  }

  if (isOwn) {
    return (
      <motion.div
        key={message.id.toString()}
        variants={bubbleVariants}
        initial="hidden"
        animate="visible"
        className="flex justify-end"
        data-ocid={`chat.item.${index + 1}`}
      >
        <div className="flex flex-col items-end gap-1 max-w-[75%]">
          <div className="bg-bubble-user text-bubble-user-fg px-4 py-2.5 rounded-2xl rounded-br-sm text-sm shadow-xs leading-relaxed">
            {message.text}
          </div>
          <span className="text-[11px] text-muted-foreground px-1">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </motion.div>
    );
  }

  // Bot or other users
  return (
    <motion.div
      key={message.id.toString()}
      variants={bubbleVariants}
      initial="hidden"
      animate="visible"
      className="flex justify-start"
      data-ocid={`chat.item.${index + 1}`}
    >
      <div className="flex flex-col items-start gap-1 max-w-[75%]">
        <span className="text-[11px] font-semibold text-muted-foreground px-1 flex items-center gap-1">
          {isBot ? "🤖" : "👤"} {message.sender}
        </span>
        <div className="bg-bubble-bot text-bubble-bot-fg px-4 py-2.5 rounded-2xl rounded-bl-sm text-sm shadow-xs leading-relaxed">
          {message.text}
        </div>
        <span className="text-[11px] text-muted-foreground px-1">
          {formatTime(message.timestamp)}
        </span>
      </div>
    </motion.div>
  );
}

// ─── Chat Screen ──────────────────────────────────────────────────────────────

function ChatScreen({ username }: { username: string }) {
  const [input, setInput] = useState("");
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: polledMessages, isLoading: isLoadingMessages } =
    useGetMessages();
  const { mutate: postMessage, isPending: isSending } = usePostMessage();

  // Merge polled messages into local state (dedup by id)
  useEffect(() => {
    if (!polledMessages) return;
    setLocalMessages((prev) => {
      const merged = dedupeMessages([...prev, ...polledMessages]);
      return merged;
    });
  }, [polledMessages]);

  // Auto-scroll to bottom — scroll after every render when messages exist
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isSending) return;
    setInput("");
    postMessage(
      { username, text },
      {
        onSuccess: (newMessages) => {
          setLocalMessages((prev) => dedupeMessages([...prev, ...newMessages]));
        },
      },
    );
    // Focus back on input after send
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [input, isSending, username, postMessage]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div
        className="w-full max-w-md flex flex-col"
        style={{ height: "min(600px, calc(100vh - 2rem))" }}
      >
        <Card className="rounded-2xl shadow-xl border-border flex flex-col overflow-hidden h-full">
          {/* Header */}
          <header className="bg-bubble-user px-4 py-3.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-white text-lg tracking-tight">
                💬 Chat App
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
              <span className="text-white/80 text-xs font-medium">
                {username}
              </span>
            </div>
          </header>

          {/* Message List */}
          <CardContent
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-background"
            data-ocid="chat.list"
          >
            {isLoadingMessages && localMessages.length === 0 ? (
              <div
                className="flex items-center justify-center h-full"
                data-ocid="chat.loading_state"
              >
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="text-sm">Loading messages…</span>
                </div>
              </div>
            ) : localMessages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-muted-foreground">
                  <div className="text-3xl mb-2">💬</div>
                  <p className="text-sm">No messages yet. Say hello!</p>
                </div>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {localMessages.map((msg, idx) => (
                  <MessageBubble
                    key={msg.id.toString()}
                    message={msg}
                    username={username}
                    index={idx}
                  />
                ))}
              </AnimatePresence>
            )}
            <div ref={messagesEndRef} />
          </CardContent>

          {/* Input Bar */}
          <footer className="p-3 border-t border-border bg-card shrink-0">
            <div className="flex items-center gap-2">
              <Input
                ref={inputRef}
                data-ocid="chat.input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message…"
                disabled={isSending}
                className="h-10 rounded-xl border-border focus-visible:ring-bubble-user flex-1 text-sm"
                maxLength={500}
                autoComplete="off"
              />
              <Button
                data-ocid="chat.send_button"
                onClick={handleSend}
                disabled={!input.trim() || isSending}
                className="h-10 w-10 rounded-xl bg-bubble-user text-bubble-user-fg hover:opacity-90 transition-opacity p-0 shrink-0 disabled:opacity-40"
                aria-label="Send message"
              >
                {isSending ? (
                  <Loader2
                    className="w-4 h-4 animate-spin"
                    data-ocid="chat.loading_state"
                  />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </footer>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-3">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Built with love using caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [username, setUsername] = useState<string | null>(null);

  return (
    <AnimatePresence mode="wait">
      {!username ? (
        <motion.div
          key="username"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <UsernameScreen onEnter={setUsername} />
        </motion.div>
      ) : (
        <motion.div
          key="chat"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChatScreen username={username} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
