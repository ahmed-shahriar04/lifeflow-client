"use client";

import ChatMarkdown from "./ChatMarkdown";

import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCommentDots, faDroplet, faMinus, faPaperPlane, faRotateLeft, faXmark } from "@fortawesome/free-solid-svg-icons";
import { authClient } from "@/lib/auth-client";
import { chatHistory } from "@/lib/chat-history";

const questions = [
  "Who can donate blood?",
  "How should I prepare for blood donation?",
  "What happens during blood donation?",
  "What should I do after donating blood?",
];

const errors = {
  400: "That message could not be sent. Try a shorter question.",
  422: "Try asking a general blood donation question.",
  429: "LifeFlow AI is busy. Wait a moment and retry.",
  503: "LifeFlow AI is temporarily unavailable.",
  504: "LifeFlow AI took too long to respond. Try again.",
};

function ChatConversation() {
  const dialog = useRef(null);
  const launcher = useRef(null);
  const composer = useRef(null);
  const heading = useRef(null);
  const transcript = useRef(null);
  const request = useRef(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    const panel = dialog.current;
    const viewport = window.visualViewport;
    if (!viewport) return;
    function fitViewport() {
      if (!panel.open) return;
      panel.style.setProperty("--chat-viewport", viewport.height + "px");
      panel.style.setProperty("--chat-inset", Math.max(0,
        document.documentElement.clientHeight - viewport.height - viewport.offsetTop) + "px");
    }
    viewport.addEventListener("resize", fitViewport);
    viewport.addEventListener("scroll", fitViewport);
    return () => {
      viewport.removeEventListener("resize", fitViewport);
      viewport.removeEventListener("scroll", fitViewport);
    };
  }, []);

  useEffect(() => {
    const log = transcript.current;
    log.scrollTop = log.scrollHeight;
  }, [messages, pending, loading, error]);

  function clear() {
    request.current?.abort();
    request.current = null;
    setMessages([]);
    setDraft("");
    setPending(null);
    setLoading(false);
    setError(null);
  }

  async function send(question) {
    if (!question || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(question);
    setLoading(true);
    setError(null);
    const history = chatHistory(messages, question);

    try {
      const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/ai/chat", {
        method: "POST",
        credentials: "omit",
        cache: "no-store",
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, history }),
      });
      if (!response.ok) {
        if (request.current === controller) setError(response.status);
        return;
      }
      const { reply } = await response.json();
      if (typeof reply !== "string" || !reply.trim()) throw new Error();
      if (request.current === controller) {
        setMessages((previous) => [...previous, { role: "user", text: question }, { role: "assistant", text: reply }]);
        setPending(null);
      }
    } catch {
      if (request.current === controller) setError(503);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!draft.trim() || request.current) return;
    void send(draft.trim());
    setDraft("");
  }

  function open() {
    dialog.current.style.removeProperty("--chat-viewport");
    dialog.current.style.removeProperty("--chat-inset");
    dialog.current.showModal();
    transcript.current.scrollTop = transcript.current.scrollHeight;
    heading.current.focus({ preventScroll: true });
  }

  function closeAndClear() {
    clear();
    dialog.current.close();
  }

  return (
    <>
      <button ref={launcher} type="button" onClick={open} aria-label="Open LifeFlow AI"
        aria-haspopup="dialog" aria-controls="lifeflow-chat"
        className="chat-launcher chat-gradient fixed right-4 z-40 grid size-14 place-items-center rounded-[1.25rem] text-white shadow-lg sm:right-6">
        <FontAwesomeIcon icon={faCommentDots} className="size-5" aria-hidden="true" />
      </button>
      <dialog ref={dialog} id="lifeflow-chat" aria-labelledby="chat-title" aria-describedby="chat-privacy chat-disclaimer"
        onClose={() => launcher.current?.focus()}
        className="chat-panel fixed inset-auto right-2 m-0 max-h-none w-[min(25rem,calc(100%-1rem))] max-w-none overflow-y-auto rounded-[1.5rem] border border-base-300 bg-base-200 text-base-content shadow-2xl backdrop:bg-slate-950/25 sm:right-6">
        <div className="flex h-full min-h-0 flex-col">
          <header className="chat-gradient flex shrink-0 items-center justify-between gap-2 px-3 py-2.5 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/20">
                <FontAwesomeIcon icon={faDroplet} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 ref={heading} tabIndex={-1} id="chat-title" className="font-heading text-base font-bold">LifeFlow AI</h2>
                <p className="text-[0.6875rem] leading-tight">Your Blood Donation Assistant</p>
              </div>
            </div>
            <div className="flex shrink-0">
              <button type="button" className="chat-header-control" aria-label="Minimize chat"
                onClick={() => dialog.current.close()}>
                <FontAwesomeIcon icon={faMinus} aria-hidden="true" />
              </button>
              <button type="button" className="chat-header-control" aria-label="Close and clear chat"
                onClick={closeAndClear}>
                <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
              </button>
            </div>
          </header>
          <aside tabIndex={0} aria-label="Medical disclaimer and privacy"
            className="max-h-[32%] shrink-0 space-y-1 overflow-y-auto overscroll-contain border-b border-base-300 bg-base-200 px-4 py-2 text-[0.6875rem] leading-relaxed text-secondary">
            <p id="chat-disclaimer"><strong>General education only.</strong> Consult a healthcare professional or donation center for personal advice. Seek urgent local help in an emergency.</p>
            <p id="chat-privacy">Google Gemini processes your messages. Avoid sharing passwords, API keys, personal identifiers, medical records, private contact details, or payment information.</p>
          </aside>
          <div ref={transcript} role="log" aria-label="Conversation" aria-live="polite" tabIndex={0}
            className="chat-log min-h-10 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-base-100 p-4 text-sm">
            {messages.length === 0 && !pending && (
              <>
                <p className="chat-bubble w-fit max-w-[90%] rounded-2xl rounded-bl-sm border border-base-300 bg-base-200 px-3 py-2">Hi! Ask me about blood donation in English, বাংলা, or Banglish.</p>
                <ul className="flex flex-wrap gap-1.5">
                  {questions.map((question) => (
                    <li key={question}>
                      <button type="button" className="chat-prompt min-h-8 max-w-full rounded-full border border-base-300 bg-base-200 px-3 py-1 text-left text-xs"
                        onClick={() => { setDraft(question); composer.current.focus(); }}>
                        {question}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {(pending ? [...messages, { role: "user", text: pending }] : messages).map(({ role, text }, index) => (
              <div key={index} className={`chat-bubble w-fit max-w-[90%] rounded-2xl px-3 py-2 ${role === "user" ? "chat-gradient ml-auto whitespace-pre-wrap wrap-anywhere rounded-br-sm text-white" : "rounded-bl-sm border border-base-300 bg-base-200"}`}>
                <span className="sr-only">{role === "user" ? "You: " : "LifeFlow AI: "}</span>
                {role === "user" ? text : <ChatMarkdown>{text}</ChatMarkdown>}
              </div>
            ))}
            {loading && (
              <div role="status" className="chat-bubble inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-base-300 bg-base-200 px-3 py-3 text-secondary">
                <span className="sr-only">LifeFlow AI is responding…</span>
                <span className="chat-typing-dot" aria-hidden="true" />
                <span className="chat-typing-dot" aria-hidden="true" />
                <span className="chat-typing-dot" aria-hidden="true" />
              </div>
            )}
            {error && (
              <div>
                <p role="alert">{errors[error] || "Could not reach LifeFlow AI. Try again."}</p>
                {error !== 400 && error !== 422 && <button type="button" className="btn btn-sm mt-2"
                  onClick={() => void send(pending)}>Retry</button>}
              </div>
            )}
          </div>
          <form onSubmit={submit} className="chat-form shrink-0 border-t border-base-300 p-2">
            <label htmlFor="chat-message" className="sr-only">Blood donation question</label>
            <div className="flex items-end gap-1.5 rounded-[1.125rem] border border-base-300 bg-base-100 p-1">
              <button type="button" className="btn btn-ghost btn-circle size-10 shrink-0" aria-label="Clear conversation"
                title="Clear conversation" onClick={() => { clear(); composer.current.focus(); }}>
                <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" />
              </button>
              <textarea ref={composer} id="chat-message" rows={2} maxLength={1000}
                className="textarea min-h-10 min-w-0 flex-1 resize-none border-0 bg-transparent px-1 text-base shadow-none" placeholder="Ask a question…"
                value={draft} onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
                }} />
              <button type="submit" className="btn btn-primary btn-circle size-10 shrink-0" aria-label="Send message"
                disabled={loading || !draft.trim()}>
                <FontAwesomeIcon icon={faPaperPlane} aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}

export default function ChatWidget() {
  const { data } = authClient.useSession();
  return <ChatConversation key={data?.user?.id ?? "guest"} />;
}
