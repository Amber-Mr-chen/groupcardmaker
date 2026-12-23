"use client";
import { useState, useRef } from "react";
import { covers13 } from "../custom-design/Cover13";
import { mayReport } from "@/lib/shipsite-events";
import "./farewell.css";

export function Invite({
  recipient,
  url,
  reminder = false,
}: {
  recipient: string;
  url: string;
  reminder?: boolean;
}) {
  const [deadline, setDeadline] = useState(""),
    [notice, setNotice] = useState("");
  const when = deadline
    ? ` by ${new Date(deadline + "T12:00").toLocaleDateString("en-US", { dateStyle: "long" })}`
    : "";
  const text = `${reminder ? "A quick reminder" : "Hi team"} — please sign ${recipient.trim()}’s farewell card${when}. A favorite memory or a few words would mean a lot. No account needed.${url ? "\n" + url : " Please use the signing link I shared earlier."}`;
  return (
    <details className="farewell14">
      <summary>
        {reminder ? "Write a reminder" : "Invite the team by chat or email"}
      </summary>
      <label>
        Reply by (optional, message only)
        <input
          type="date"
          value={deadline}
          onChange={(e) => {
            setDeadline(e.target.value);
            setNotice("");
          }}
        />
      </label>
      <textarea
        readOnly
        rows={5}
        aria-label="Message to coworkers"
        value={text}
        onFocus={(e) => e.target.select()}
      />
      <button
        className="ss-secondary"
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setNotice("Copied. Paste it into your team chat or email.");
          } catch {
            setNotice("Select and copy the message above.");
          }
        }}
      >
        Copy {reminder ? "reminder" : "invitation"}
      </button>
      <p role="status">{notice}</p>
    </details>
  );
}

type Notes = {
  recipient: string;
  cover: string;
  messages: { name: string; message: string }[];
};
export function Book({ card }: { card: Notes }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false),
    [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [answer, setAnswer] = useState("");
  const pending = useRef(false);
  async function vote(value: "yes" | "no") {
    if (pending.current || answer === "saved" || !mayReport()) return;
    pending.current = true;
    setAnswer("pending");
    try {
      const r = await fetch("/api/cards/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        referrerPolicy: "no-referrer",
        body: JSON.stringify({ value }),
      });
      if (!r.ok || !(await r.json()).ok) throw Error();
      setAnswer("saved");
    } catch {
      setAnswer("error");
    } finally {
      pending.current = false;
    }
  }
  return (
    <section className="farewell14">
      <h3>A book for {card.recipient}</h3>
      <p>
        Start with all {card.messages.length} notes. Add photos and download a
        PDF or poster free during testing. Edits won’t change the online card.
      </p>
      <button
        type="button"
        className="ss-secondary"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        Make a keepsake
      </button>
      <dialog
        aria-label="Private keepsake editor"
        ref={dialog}
        className="bookDialog14"
        onClose={() => {
          setOpen(false);
          setFailed(false);
        }}
      >
        <div>
          <span>Download before closing. Local edits will be lost.</span>
          <button
            type="button"
            className="ss-secondary"
            onClick={() => dialog.current?.close()}
          >
            Back to card
          </button>
        </div>
        {failed ? (
          <p role="alert">
            The editor couldn’t load. Your online card is safe. Close and try
            again.
          </p>
        ) : (
          open && (
            <iframe
              title="Your farewell book"
              src="/keepsake/private/"
              referrerPolicy="no-referrer"
              onLoad={(e) => {
                try {
                  const frame = e.currentTarget.contentWindow as Window & {
                    loadPublished?: (
                      recipient: string,
                      design: number,
                      entries: string[][],
                    ) => void;
                  };
                  if (!frame.loadPublished) throw Error();
                  frame.loadPublished(
                    card.recipient,
                    Math.max(0, covers13.indexOf(card.cover)),
                    card.messages.map((m) => [m.name, m.message]),
                  );
                  setReady(true);
                } catch {
                  setFailed(true);
                }
              }}
            />
          )
        )}
      </dialog>
      {ready && mayReport() && (
        <div role="group" aria-label="Optional survey">
          {answer === "saved" ? (
            <p role="status">Thanks for your feedback. No payment was taken.</p>
          ) : (
            <>
              <p>
                Would you pay $1.99 for this book in the future? Optional survey
                only. We save your answer without card details.
              </p>
              {(["yes", "no"] as const).map((v) => (
                <button
                  type="button"
                  key={v}
                  className="ss-secondary"
                  disabled={answer === "pending"}
                  onClick={() => vote(v)}
                >
                  {v === "yes" ? "Yes, I would" : "No, thanks"}
                </button>
              ))}
              {answer === "error" && (
                <p role="alert">
                  Couldn’t save feedback. Your card is unchanged.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
