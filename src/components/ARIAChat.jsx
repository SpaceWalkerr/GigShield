import { useCallback, useEffect, useRef, useState } from "react";
import { SendHorizontal, X } from "lucide-react";
import { CookieByte } from "./ui/icons";
import { onOpenChat } from "./shell/chatBus";
import { getApiUrl } from "../utils/api";
import { useT } from "../hooks/useT";

const quickQuestions = [
  ["Which weather starts a payout?", "किस मौसम में पैसा मिलता है?", "Kis mausam mein paisa milta hai?"],
  ["How long does a payout take?", "पैसा आने में कितना समय लगता है?", "Paisa aane mein kitna time lagta hai?"],
  ["Why did my weekly price change?", "मेरा साप्ताहिक दाम क्यों बदला?", "Mera weekly price kyun badla?"],
  ["How do I change my plan?", "मैं अपना प्लान कैसे बदलूं?", "Main apna plan kaise badlun?"],
];

/** Replies use a little Markdown: **bold** and "- " lists. Nothing else is needed. */
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : part,
  );
}

function Reply({ text }) {
  const blocks = [];
  text.split(/\n+/).forEach((raw) => {
    const row = raw.trim();
    if (!row) return;
    const item = row.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    const last = blocks[blocks.length - 1];
    if (item) {
      if (last?.items) last.items.push(item[1]);
      else blocks.push({ items: [item[1]] });
    } else {
      blocks.push({ text: row.replace(/^#+\s*/, "") });
    }
  });

  return (
    <div className="bot">
      {blocks.map((block, index) =>
        block.items ? (
          <ul key={index}>
            {block.items.map((entry, i) => (
              <li key={i}>{inline(entry)}</li>
            ))}
          </ul>
        ) : (
          <p key={index}>{inline(block.text)}</p>
        ),
      )}
    </div>
  );
}

export default function ARIAChat({ session, riskLevel, button = true }) {
  const t = useT();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unread, setUnread] = useState(0);
  const [aside, setAside] = useState(false);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const endRef = useRef(null);

  const firstName = session?.name?.split(" ")[0] || "";

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    setUnread(0);
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => onOpenChat(open), [open]);

  // Step aside while the page is being read; come back on the way up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const now = window.scrollY;
      if (Math.abs(now - last) < 12) return;
      setAside(now > last && now > 240);
      last = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, loading, error]);

  const sendMessage = async (preset) => {
    const text = (preset || input).trim();
    if (!text || loading) return;

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch(getApiUrl("/api/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, workerName: session?.name, riskLevel }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.reply) throw new Error(data?.error || "unavailable");
      setMessages((current) => [...current, { role: "assistant", content: data.reply }]);
      if (!dialogRef.current?.open) setUnread((count) => count + 1);
    } catch {
      setError(
        t(
          "CookieByte can't answer right now. Check your connection and send it again.",
          "CookieByte अभी जवाब नहीं दे पा रहा। कनेक्शन जांचें और दोबारा भेजें।",
          "CookieByte abhi jawab nahin de pa raha. Connection check karo aur dobara bhejo.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const retry = () => {
    const last = messages[messages.length - 1];
    if (last?.role !== "user") return;
    setMessages((current) => current.slice(0, -1));
    setInput(last.content);
    setError("");
    inputRef.current?.focus();
  };

  return (
    <>
      {button ? (
      <button type="button" className="chat-fab no-print" data-aside={(aside && unread === 0) || undefined} onClick={open} aria-haspopup="dialog" aria-label={t("Ask CookieByte", "CookieByte से पूछें", "CookieByte se pucho")}>
        <CookieByte size={44} />
        <span className="label">{t("Ask CookieByte", "CookieByte से पूछें", "CookieByte se pucho")}</span>
        {unread > 0 ? <span className="count num">{unread}</span> : null}
      </button>
      ) : null}

      <dialog
        ref={dialogRef}
        className="chat"
        aria-label="CookieByte"
        onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
      >
        <div className="chat-head tarp on-tarp">
          <CookieByte size={46} talking={loading} />
          <div>
            <h2>CookieByte</h2>
            <p>{t("Knows your cover, payouts and plans", "कवर, भुगतान और प्लान की जानकारी", "Cover, payouts aur plans ki jaankari")}</p>
          </div>
          <button type="button" className="icon-btn" style={{ marginLeft: "auto" }} onClick={() => dialogRef.current?.close()} aria-label={t("Close chat", "चैट बंद करें", "Chat band karo")}>
            <X size={22} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>

        <div className="chat-log" role="log" aria-live="polite">
          <div className="bot">
            <p>
              {firstName
                ? t(`Hello ${firstName}. What do you want to know?`, `नमस्ते ${firstName}। आप क्या जानना चाहते हैं?`, `Namaste ${firstName}. Kya jaanna hai?`)
                : t("Hello. What do you want to know?", "नमस्ते। आप क्या जानना चाहते हैं?", "Namaste. Kya jaanna hai?")}
            </p>
          </div>

          {messages.map((message, index) =>
            message.role === "user" ? (
              <p key={index} className="me">
                {message.content}
              </p>
            ) : (
              <Reply key={index} text={message.content} />
            ),
          )}

          {loading ? (
            <div className="bot" aria-label={t("CookieByte is writing", "CookieByte लिख रहा है", "CookieByte likh raha hai")}>
              <span className="typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
          ) : null}

          {error ? (
            <div className="note" data-level="stop" role="alert">
              <div>
                <p>{error}</p>
                <button type="button" className="link" onClick={retry}>
                  {t("Edit and send again", "बदलकर दोबारा भेजें", "Badal kar dobara bhejo")}
                </button>
              </div>
            </div>
          ) : null}

          {messages.length === 0 ? (
            <div className="chat-quick">
              {quickQuestions.map((question) => {
                const text = t(...question);
                return (
                  <button key={question[0]} type="button" onClick={() => sendMessage(text)}>
                    {text}
                  </button>
                );
              })}
            </div>
          ) : null}
          <div ref={endRef} />
        </div>

        <form
          className="chat-form"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
        >
          <label htmlFor="chat-input" className="sr-only">
            {t("Your question", "आपका सवाल", "Aapka sawaal")}
          </label>
          <textarea
            id="chat-input"
            ref={inputRef}
            className="input"
            rows={1}
            value={input}
            placeholder={t("Type your question", "अपना सवाल लिखें", "Apna sawaal likho")}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendMessage();
              }
            }}
          />
          <button type="submit" className="btn btn-tarp" disabled={!input.trim() || loading} aria-label={t("Send", "भेजें", "Bhejo")}>
            <SendHorizontal size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </form>
      </dialog>
    </>
  );
}
