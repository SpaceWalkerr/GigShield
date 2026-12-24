import { useCallback, useEffect, useRef, useState } from "react";
import { SendHorizontal, X } from "lucide-react";
import { CookieByte } from "./ui/icons";
import { onOpenChat } from "./shell/chatBus";
import { chatPlan, quickTopics, topicFor } from "../data/chatAnswers";
import { useT } from "../hooks/useT";
import { postToServer } from "../utils/api";

const pause = (ms) => new Promise((done) => window.setTimeout(done, ms));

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
    // On a touch screen the keyboard would cover the questions to pick from
    if (!window.matchMedia?.("(pointer: coarse)").matches) inputRef.current?.focus({ preventScroll: true });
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
  }, [messages, loading]);

  /**
   * Known questions are answered here, from the app's own numbers. Anything else
   * goes to the chat server, if there is one, and falls back to the closest topic.
   */
  const answer = async (text, history, topic) => {
    const plan = chatPlan(session, text);
    if (topic) {
      await pause(350);
      return { content: topic.answer(t, plan, text), topic: topic.id };
    }
    const guess = topicFor(text);
    try {
      const json = await postToServer("/api/chat", { messages: history, workerName: session?.name, riskLevel });
      if (json.reply && !json.offline) return { content: json.reply };
    } catch (error) {
      console.info("[Chat] Answering without the server:", error.message);
    }
    if (guess) return { content: guess.answer(t, plan, text), topic: guess.id };
    return {
      content: t("I can't answer that one yet. Try one of these:", "इसका जवाब अभी मेरे पास नहीं है। इनमें से पूछें:", "Iska jawab abhi mere paas nahin hai. Inmein se pucho:"),
      unsure: true,
    };
  };

  const send = async (text, topic) => {
    if (!text || loading) return;
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    const reply = await answer(text, next.map(({ role, content }) => ({ role, content })), topic);
    setMessages((current) => [...current, { role: "assistant", ...reply }]);
    setLoading(false);
    if (!dialogRef.current?.open) setUnread((count) => count + 1);
  };

  // Offer what hasn't been asked yet, so nobody has to type on a phone
  const answered = messages.map((message) => message.topic);
  const left = quickTopics.filter((topic) => !answered.includes(topic.id));
  const last = messages[messages.length - 1];
  const offers = loading ? [] : last?.unsure && left.length === 0 ? quickTopics : messages.length ? left.slice(0, 3) : left;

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

          {offers.length ? (
            <div className="chat-quick">
              {offers.map((topic) => (
                <button key={topic.id} type="button" onClick={() => send(t(...topic.ask), topic)}>
                  {t(...topic.ask)}
                </button>
              ))}
            </div>
          ) : null}
          <div ref={endRef} />
        </div>

        <form
          className="chat-form"
          onSubmit={(event) => {
            event.preventDefault();
            send(input.trim());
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
                send(input.trim());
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
