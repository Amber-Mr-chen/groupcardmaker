"use client";
import { Album, Picker, SaveLink } from "../custom-design/Album";
import { useCardLink } from "./useCardLink";
import { PrivateLink, cardLink, forget } from "./PrivateLink";
import { useState } from "react";
import { Book, Invite } from "./Farewell";
import { ToolFrame, Field, PrimaryAction } from "@/components/Layout";
type Card = {
  cover: string;
  recipient: string;
  status: string;
  messages: { id: string; name: string; message: string }[];
  print_allowed: boolean;
  receipt_confirmed: boolean;
};
export function ManageCardTool({ s }: { s: Record<string, string> }) {
  const [deleting, setDeleting] = useState(false),
    [recipientUrl, setRecipientUrl] = useState("");
  const { link, setLink, direct } = useCardLink("manage", (url) =>
    request(undefined, undefined, undefined, url),
  );
  const [card, setCard] = useState<Card | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [confirmed, setConfirmed] = useState(false),
    [resultLink, setResultLink] = useState("");
  function token(url = link) {
    return new URL(url, location.origin).hash.slice(1);
  }
  async function request(
    action?: string,
    message_id?: string,
    link_role?: string,
    url = link,
  ) {
    if (
      busy ||
      (action === "publish" && !card?.messages.length) ||
      (action === "delete" && !deleting)
    )
      return;
    if (!cardLink(url.trim(), "manage")) {
      setError(s.manageError);
      return;
    }
    setDeleting(false);
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/cards/manage", {
        method: action ? "POST" : "GET",
        headers: {
          Authorization: "Bearer " + token(url),
          ...(action
            ? {
                "Content-Type": "application/json",
                "Idempotency-Key": crypto.randomUUID(),
              }
            : {}),
        },
        ...(action
          ? {
              body: JSON.stringify({
                action,
                message_id,
                link_role,
                confirmed,
              }),
            }
          : {}),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      if (action === "delete") {
        forget(url.trim());
        location.replace("/#tool");
        setCard(null);
        setResultLink("");
        setLink("");
      } else if (action) {
        if (action === "publish") setResultLink("");
        if ((action === "publish" || link_role === "recipient") && data.link)
          setRecipientUrl(new URL(data.link, location.origin).href);
        else if (data.link)
          setResultLink(new URL(data.link, location.origin).href);
        const r = await fetch("/api/cards/manage", {
          headers: { Authorization: "Bearer " + token(url) },
        });
        if (r.ok) setCard(await r.json());
      } else setCard(data);
      setConfirmed(false);
    } catch {
      setError(s.manageError);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div
      data-capability="manage-card"
      data-error={error ? "manage_failed" : undefined}
      data-operation="tool-spec"
      data-state={
        busy ? "working" : error ? "error" : card ? "success" : "idle"
      }
    >
      <ToolFrame
        id="tool"
        state={busy ? "working" : error ? "error" : card ? "success" : "idle"}
      >
        <div className="ss-tool-part">
          {!card && !busy && (
            <PrivateLink
              open={(url) => {
                setLink(url);
                void request(undefined, undefined, undefined, url);
              }}
            />
          )}
          {direct && !error && (busy || card) ? (
            busy && <p role="status">{s.loading}</p>
          ) : (
            <>
              <Field label={s.managementLink} htmlFor="field-managementLink">
                <input
                  id="field-managementLink"
                  autoComplete="off"
                  disabled={busy}
                  data-tool-input="managementlink"
                  value={link}
                  onChange={(e) => {
                    setDeleting(false);
                    setRecipientUrl("");
                    setLink(e.target.value);
                    setCard(null);
                    setConfirmed(false);
                    setResultLink("");
                  }}
                />
              </Field>
              <PrimaryAction
                data-tool-action="run"
                data-jtbd-action
                aria-disabled={!link || busy}
                onClick={() => void request()}
              >
                {busy ? s.loading : s.reviewCard}
              </PrimaryAction>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          {card && (
            <div data-tool-output>
              <h2>{card.recipient}</h2>
              {cardLink(link.trim(), "manage") && (
                <PrivateLink url={cardLink(link.trim(), "manage")!} />
              )}
              <p>
                {s.cardStatus}: {s[card.status] || card.status}
              </p>
              <p>{card.receipt_confirmed ? s.receiptYes : s.receiptNo}</p>
              {card.status === "published" ? (
                <p>
                  <a href="/#tool">Create another card</a>
                </p>
              ) : (
                <p>
                  {card.messages.length} notes collected. Review them before
                  publishing. You’ll get a link to send to the person leaving.
                  We don’t send it automatically.{" "}
                  {!card.messages.length &&
                    "At least one message is required to publish."}
                </p>
              )}
              {recipientUrl && (
                <>
                  <Field
                    label="Send this free reading link to the recipient and keep a copy"
                    htmlFor="recipient-url"
                  >
                    <input
                      id="recipient-url"
                      readOnly
                      value={recipientUrl}
                      onFocus={(e) => e.target.select()}
                    />
                  </Field>
                  <SaveLink url={recipientUrl} />
                </>
              )}
              {card.status === "published" && <Book card={card} />}
              {card.status === "open" && (
                <Invite recipient={card.recipient} url={resultLink} reminder />
              )}
              {
                <details data-recipient-preview>
                  <summary>
                    Preview the recipient’s card ({card.messages.length})
                  </summary>
                  {card.status === "open" && (
                    <p>
                      Signing is open. New messages may arrive. Close signing
                      and review again before publishing.
                    </p>
                  )}
                  <Album {...card} />
                  <button
                    type="button"
                    className="ss-secondary card-export"
                    onClick={() => window.print()}
                  >
                    Print or save as PDF
                  </button>
                </details>
              }
              <label>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => {
                    setDeleting(false);
                    setConfirmed(e.target.checked);
                  }}
                />
                {s.confirmManage}
              </label>
              {card.messages.map((m) => (
                <article key={m.id} className="card-message">
                  <h3>{m.name}</h3>
                  <p>{m.message}</p>
                  {card.status !== "published" && (
                    <button
                      className="ss-secondary"
                      disabled={!confirmed || busy}
                      onClick={() => void request("remove_message", m.id)}
                    >
                      {s.removeMessage}
                    </button>
                  )}
                </article>
              ))}
              {deleting ? (
                <section>
                  <h3>Delete the entire card for {card.recipient}?</h3>
                  <p>
                    All messages and links will be lost. This cannot be undone.
                  </p>
                  <button
                    className="ss-secondary"
                    onClick={() => setDeleting(false)}
                  >
                    Cancel
                  </button>{" "}
                  <button
                    className="ss-primary"
                    disabled={!confirmed || busy}
                    onClick={() => void request("delete")}
                  >
                    Delete permanently
                  </button>
                </section>
              ) : (
                <div className="manage-actions">
                  {card.status !== "published" && (
                    <>
                      <button
                        className="ss-secondary"
                        disabled={!confirmed || busy}
                        onClick={() => void request("close")}
                      >
                        {s.closeCard}
                      </button>
                      <button
                        className="ss-primary"
                        disabled={!confirmed || busy || !card.messages.length}
                        onClick={() => void request("publish")}
                      >
                        {s.publishCard}
                      </button>
                    </>
                  )}
                  {card.status === "open" && (
                    <button
                      className="ss-secondary"
                      disabled={!confirmed || busy}
                      onClick={() =>
                        void request("rotate_link", undefined, "sign")
                      }
                    >
                      {s.rotateSigning}
                    </button>
                  )}
                  {card.status === "published" && !recipientUrl && (
                    <button
                      className="ss-secondary"
                      disabled={!confirmed || busy}
                      onClick={() => {
                        if (
                          window.confirm(
                            "Replace the reading link? The previous link will stop working.",
                          )
                        )
                          void request("rotate_link", undefined, "recipient");
                      }}
                    >
                      Replace lost reading link
                    </button>
                  )}
                  <button
                    className="ss-secondary"
                    disabled={!confirmed || busy}
                    onClick={() => setDeleting(true)}
                  >
                    {s.deleteCard}
                  </button>
                </div>
              )}
              {resultLink && (
                <Field label={s.generatedLink} htmlFor="field-generatedLink">
                  <input id="field-generatedLink" readOnly value={resultLink} />
                </Field>
              )}
            </div>
          )}
        </div>
      </ToolFrame>
    </div>
  );
}
