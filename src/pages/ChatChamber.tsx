import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, AlertTriangle, Info, Lock, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";

const MAX_MESSAGES = 25;
const MAX_CHARS = 150;

const USER_ALIAS = "StarGazer";
const MATCH_ALIAS = "MoonlitCoder";

const PROFANITY_LIST = [
  "fuck", "shit", "ass", "damn", "bitch", "bastard", "dick", "crap", "piss", "slut",
  "whore", "cunt", "nigger", "fag", "retard",
];

const SYSTEM_TIPS = [
  "💡 Tip: Ask something meaningful. You only have 25 chances.",
  "💡 Tip: What's their favorite thing about WVSU?",
  "💡 Tip: Share a fun fact about yourself!",
  "💡 Tip: Quality over quantity — make each message count.",
  "💡 Tip: What's something you've never told anyone?",
];

const SIMULATED_REPLIES = [
  "That's really interesting! Tell me more 😊",
  "Haha, I love that! What else?",
  "Hmm, that's a great question. Let me think...",
  "Same here! We have so much in common 💛",
  "I wasn't expecting that! You're fun to talk to.",
  "Okay I'm curious — what's your favorite memory from uni?",
  "That's deep. I respect that.",
  "Haha you're making this easy 😄",
];

interface Message {
  id: number;
  text: string;
  sender: "user" | "match" | "system";
  alias?: string;
  time: string;
}

function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase();
  return PROFANITY_LIST.some((word) => lower.includes(word));
}

const ChatChamber = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: `Hey there, ${USER_ALIAS}! 👋`, sender: "match", alias: MATCH_ALIAS, time: "Just now" },
  ]);
  const [input, setInput] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const [showLockAnim, setShowLockAnim] = useState(false);

  const userMsgCount = messages.filter((m) => m.sender === "user").length;
  const remaining = MAX_MESSAGES - userMsgCount;

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // System tips at intervals
  useEffect(() => {
    if (isLocked) return;
    if (userMsgCount > 0 && userMsgCount % 5 === 0 && userMsgCount < MAX_MESSAGES) {
      const tip = SYSTEM_TIPS[Math.floor(Math.random() * SYSTEM_TIPS.length)];
      setMessages((prev) => {
        if (prev[prev.length - 1]?.sender === "system") return prev;
        return [...prev, { id: prev.length + 1, text: tip, sender: "system", time: "" }];
      });
    }
  }, [userMsgCount, isLocked]);

  // Lock & redirect
  useEffect(() => {
    if (remaining <= 0 && !isLocked) {
      setIsLocked(true);
      setShowLockAnim(true);
      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          text: '🔒 The Chat has Locked!\n"The 25-message limit has been reached. Data exchange complete."\nYou\'ve used your 25 chances to spark a connection.',
          sender: "system",
          time: "",
        },
      ]);
      setTimeout(() => navigate("/post-chat"), 5000);
    }
  }, [remaining, isLocked, navigate]);

  const send = () => {
    if (!input.trim() || isLocked || remaining <= 0) return;

    if (containsProfanity(input)) {
      toast({
        title: "Message blocked",
        description: "Let's keep the CALEBration respectful. 🙏",
        variant: "destructive",
      });
      return;
    }

    const trimmed = input.trim().slice(0, MAX_CHARS);
    setMessages((prev) => [
      ...prev,
      { id: prev.length + 1, text: trimmed, sender: "user", alias: USER_ALIAS, time: "Now" },
    ]);
    setInput("");

    // Simulate reply
    setTimeout(() => {
      const reply = SIMULATED_REPLIES[Math.floor(Math.random() * SIMULATED_REPLIES.length)];
      setMessages((prev) => [
        ...prev,
        { id: prev.length + 1, text: reply, sender: "match", alias: MATCH_ALIAS, time: "Now" },
      ]);
    }, 1200 + Math.random() * 1000);
  };

  return (
    <div className="min-h-screen bg-background pt-20 pb-4 flex flex-col">
      <div className="container mx-auto px-4 max-w-lg flex-1 flex flex-col">
        {/* Safety banner */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-navy/10 border border-navy/20 mb-3">
          <Shield className="w-4 h-4 text-navy-light shrink-0" style={{ color: "hsl(var(--navy-light))" }} />
          <p className="text-xs" style={{ color: "hsl(var(--navy-light))" }}>
            Be respectful. Consent and safety come first.
          </p>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between py-3 border-b border-border mb-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-lg font-bold text-foreground">Caleble Chat</h1>
              <Dialog>
                <DialogTrigger asChild>
                  <button className="w-6 h-6 rounded-full bg-muted flex items-center justify-center hover:bg-border transition-colors">
                    <Info className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-sm">
                  <DialogHeader>
                    <DialogTitle className="font-display">Chat Rules</DialogTitle>
                    <DialogDescription>Guidelines for your CALEBration Chamber</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 text-sm text-foreground">
                    <div className="flex gap-3 items-start">
                      <span className="text-lg">💬</span>
                      <p><strong>25 messages max.</strong> Make each one count — there are no extensions.</p>
                    </div>
                    <div className="flex gap-3 items-start">
                      <span className="text-lg">✏️</span>
                      <p><strong>150 characters per message.</strong> Be concise and intentional.</p>
                    </div>
                    <div className="flex gap-3 items-start">
                      <span className="text-lg">🚫</span>
                      <p><strong>No profanity.</strong> Messages with inappropriate language will be blocked.</p>
                    </div>
                    <div className="flex gap-3 items-start">
                      <span className="text-lg">🎭</span>
                      <p><strong>Alias only.</strong> No real names, socials, or personal identifiers.</p>
                    </div>
                    <div className="flex gap-3 items-start">
                      <span className="text-lg">🔒</span>
                      <p><strong>After 25 messages</strong>, chat locks and you'll choose: Reveal, Recalibrate, or End.</p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <p className="text-xs text-muted-foreground">
              <span style={{ color: "hsl(var(--gold))" }} className="font-semibold">{USER_ALIAS}</span>
              {" ↔ "}
              <span style={{ color: "hsl(var(--gold))" }} className="font-semibold">{MATCH_ALIAS}</span>
            </p>
          </div>
          <div className="text-right">
            <div
              className="text-sm font-bold font-display"
              style={{ color: remaining <= 5 ? "hsl(var(--destructive))" : "hsl(var(--gold))" }}
            >
              {remaining}/{MAX_MESSAGES}
            </div>
            <p className="text-[10px] text-muted-foreground">messages left</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 rounded-full bg-muted mb-4 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-gold"
            animate={{ width: `${(userMsgCount / MAX_MESSAGES) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>

        {/* Warnings */}
        <AnimatePresence>
          {remaining <= 10 && remaining > 5 && !isLocked && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border mb-3"
              style={{ backgroundColor: "hsl(var(--warning) / 0.1)", borderColor: "hsl(var(--warning) / 0.2)" }}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: "hsl(var(--warning))" }} />
              <p className="text-xs" style={{ color: "hsl(var(--warning))" }}>
                {remaining} messages remaining. Choose your words wisely!
              </p>
            </motion.div>
          )}
          {remaining <= 5 && remaining > 0 && !isLocked && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-destructive/10 border border-destructive/20 mb-3"
            >
              <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
              <p className="text-xs text-destructive">
                Only {remaining} message{remaining !== 1 ? "s" : ""} remaining! Make them count.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : msg.sender === "system" ? "justify-center" : "justify-start"
                }`}
              >
                {msg.sender === "system" ? (
                  <div className="max-w-[90%] px-4 py-2.5 rounded-2xl text-xs text-center text-muted-foreground bg-muted/50 whitespace-pre-line">
                    {msg.text}
                  </div>
                ) : (
                  <div className="max-w-[80%]">
                    <p className="text-[10px] font-semibold mb-1 px-1" style={{ color: "hsl(var(--gold))" }}>
                      {msg.alias}
                    </p>
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm ${
                        msg.sender === "user"
                          ? "bg-gradient-gold rounded-br-md"
                          : "bg-muted text-foreground rounded-bl-md"
                      }`}
                      style={msg.sender === "user" ? { color: "hsl(var(--navy-deep))" } : {}}
                    >
                      {msg.text}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Lock animation */}
        <AnimatePresence>
          {showLockAnim && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-6"
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, -5, 5, 0] }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <Lock className="w-12 h-12 mx-auto mb-3" style={{ color: "hsl(var(--gold))" }} />
              </motion.div>
              <p className="text-sm text-muted-foreground">Redirecting to your decision screen...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input */}
        {!isLocked && (
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Type a message..."
                className="w-full px-4 py-3 pr-16 rounded-xl bg-muted border border-border text-foreground text-sm focus:outline-none focus:ring-2 placeholder:text-muted-foreground"
                style={{ "--tw-ring-color": "hsl(var(--gold) / 0.4)" } as React.CSSProperties}
              />
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs"
                style={{ color: input.length >= MAX_CHARS ? "hsl(var(--destructive))" : "hsl(var(--muted-foreground))" }}
              >
                {input.length}/{MAX_CHARS}
              </span>
            </div>
            <button
              onClick={send}
              disabled={!input.trim()}
              className="px-4 rounded-xl bg-gradient-gold disabled:opacity-40 hover:scale-105 transition-transform"
              style={{ color: "hsl(var(--navy-deep))" }}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatChamber;
