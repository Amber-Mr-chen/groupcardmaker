"use client";
import { useEffect, useRef, useState } from "react";
import { Invite } from "./Farewell";
import { covers13 } from "../custom-design/Cover13";
import { homeCreated } from "../Analytics";
import { track } from "@/lib/shipsite-events";
import { cardLink, PrivateLink, ResumeCard } from "./PrivateLink";
import { mountStudio } from "../../studio13/home";
import "../../studio13/home.css";
import "../custom-design/resume.css";
import "./homeStudio.css";

export function CreateCardTool({
  s,
}: {
  s: Record<string, string>;
  title: string;
  intro?: string;
}) {
  const [draft, setDraft] = useState({ recipient: "", cover: 0, paid: false });
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState<{
    sign: string;
    manage: string;
    name: string;
  } | null>(null);
  const pending = useRef(false),
    retry = useRef<{ body: string; key: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    function update(e: Event) {
      setDraft((e as CustomEvent).detail);
    }
    el.addEventListener("studiochange", update);
    if (!el.dataset.mode) mountStudio();
    return () => el.removeEventListener("studiochange", update);
  }, []);
  useEffect(() => {
    if (result) document.getElementById("readyCard")?.focus();
  }, [result]);
  async function create() {
    const recipient = draft.recipient.trim(),
      cover = covers13[draft.cover];
    if (pending.current || result || draft.paid || !cover) return;
    if (!recipient) {
      document.getElementById("recipient")?.focus();
      setError("Enter a name to create your card.");
      return;
    }
    pending.current = true;
    setWorking(true);
    setError("");
    try {
      const body = JSON.stringify({
        recipient,
        cover,
        prompt,
        funding: "free",
      });
      if (retry.current?.body !== body)
        retry.current = { body, key: crypto.randomUUID() };
      const response = await fetch("/api/cards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": retry.current.key,
        },
        body,
      });
      if (!response.ok) {
        setError(
          response.status === 429
            ? s.createRate
            : [400, 422].includes(response.status)
              ? s.createInvalid
              : s.createError,
        );
        return;
      }
      const data = await response.json();
      const sign = cardLink(data.signing_link, "sign"),
        manage = cardLink(data.management_link, "manage");
      if (!sign || !manage || sign.split("#")[1] === manage.split("#")[1]) {
        setError(s.createError);
        return;
      }
      retry.current = null;
      setResult({ sign, manage, name: recipient });
      homeCreated();
    } catch (e) {
      setError(e instanceof SyntaxError ? s.createError : s.createNetwork);
    } finally {
      pending.current = false;
      setWorking(false);
    }
  }
  async function copy(privateLink: boolean) {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(
        privateLink ? result.manage : result.sign,
      );
      setNotice(privateLink ? s.privateCopied : s.copied);
      if (!privateLink) track("export", { format: "signing_link" });
    } catch {
      setNotice(s.copyError);
    }
  }
  return (
    <div
      ref={root}
      id="farewellStudio"
      className="ss-full"
      data-capability="create-card"
      data-operation="tool-spec"
      data-state={
        working ? "working" : result ? "success" : error ? "error" : "idle"
      }
    >
      <div className="canvasWorkspace" id="tool">
        <div className="intro">
          <h1>Make a farewell card together</h1>
          <p>Unlimited signatures. No account needed.</p>
        </div>
        <div className="switch" role="group" aria-label="Choose a format">
          <button id="basic" aria-pressed="true">
            Online card <b>Free</b>
          </button>
          <button id="premium">Keepsake book</button>
        </div>
        <div className="grid" inert={working}>
          <section id="viewer" aria-label="Live preview">
            <div className="desk" id="sample-card">
              <span className="previewName">
                For {draft.recipient || "Sarah"}
              </span>
              <div id="sheet">
                <canvas
                  id="page"
                  width="1536"
                  height="2048"
                  role="img"
                  aria-label="Card preview"
                />
              </div>
              <div className="nav">
                <button id="prev" aria-label="Previous page">
                  ←
                </button>
                <span id="number" aria-live="polite" />
                <button id="next" aria-label="Next page">
                  →
                </button>
              </div>
            </div>
            <div id="caption" />
          </section>
          <section id="panel" aria-label="Personalize your farewell">
            <div className="names">
              <label>
                Who’s leaving?
                <input
                  id="recipient"
                  maxLength={80}
                  placeholder="First name"
                  data-tool-input="recipient"
                  disabled={!!result}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.nativeEvent.isComposing &&
                      !e.repeat
                    )
                      void create();
                  }}
                />
              </label>
              <label id="sender" hidden>
                From
                <input id="team" maxLength={54} placeholder="Your team" />
              </label>
            </div>
            <div className="designs">
              <div className="line">
                <select id="styles" aria-label="Cover design" />
                <button className="link" id="design">
                  View all 12 designs ↓
                </button>
                <span id="freeInfo" hidden />
              </div>
              <div id="choices" className="studioQuick" />
            </div>
            <div id="online">
              <input
                type="hidden"
                id="field-cover"
                data-tool-input="cover"
                value={covers13[draft.cover]}
              />
              <p data-plan-match>
                Unlimited free signatures. Share one link, review the notes,
                then send the finished card.
              </p>
              <details>
                <summary>{s.more}</summary>
                <label>
                  {s.prompt}
                  <textarea
                    id="field-prompt"
                    data-tool-input="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    maxLength={500}
                  />
                </label>
              </details>
              {error && <p role="alert">{error}</p>}
              <button
                className="make"
                data-tool-action="run"
                data-jtbd-action
                disabled={working}
                onClick={() =>
                  result
                    ? document.getElementById("readyCard")?.focus()
                    : void create()
                }
              >
                {working
                  ? s.creating
                  : result
                    ? "Show my links"
                    : "Create free card →"}
              </button>
              <small>
                Five new cards per hour per browser to prevent spam.
              </small>
              <ResumeCard />
            </div>
            <div id="extras" hidden>
              <div className="photos">
                <label>
                  ＋ Cover photo
                  <input
                    id="cover"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                  />
                </label>
                <label>
                  ＋ Team photo
                  <input
                    id="group"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                  />
                </label>
              </div>
              <div id="files" />
            </div>
            <div id="bookNotes" hidden>
              <div className="line">
                <strong id="count" />
                <button className="link" id="edit">
                  Manage notes
                </button>
              </div>
              <p>
                Sample notes are included. Start fresh for your own book. Edits
                stay in this tab until reload.
              </p>
              <form id="note">
                <textarea
                  rows={2}
                  maxLength={350}
                  required
                  aria-label="Farewell message"
                  placeholder="A moment you’ll always remember…"
                />
                <div className="row">
                  <input
                    placeholder="Your name"
                    maxLength={32}
                    aria-label="Your name"
                    required
                  />
                  <button>Add note</button>
                </div>
              </form>
            </div>
            <div id="actions" hidden>
              <button id="export">Download book · PDF</button>
              <button id="poster">Poster · PNG</button>
            </div>
            <div className="line bottom">
              <button id="newcard" className="link" hidden={!draft.paid}>
                Start fresh
              </button>
              <button id="compare" />
            </div>
          </section>
        </div>
        {result && (
          <section
            id="readyCard"
            tabIndex={-1}
            data-tool-output
            data-state="success"
          >
            <h2>
              {s.ready} · {result.name}
            </h2>
            <label>
              {s.signingLink}
              <input id="field-signingLink" readOnly value={result.sign} />
            </label>
            <p>{s.shareWarning}</p>
            <button className="make" onClick={() => copy(false)}>
              {s.copySigning}
            </button>
            <Invite recipient={result.name} url={result.sign} />
            <hr />
            <h3>Private management link · Do not share</h3>
            <label>
              {s.managementLink}
              <input
                id="private-url"
                readOnly
                value={result.manage}
                onFocus={(e) => e.target.select()}
              />
            </label>
            <p>{s.managementWarning}</p>
            <button
              className="make"
              onClick={() => location.assign(result.manage)}
            >
              {s.openManagement}
            </button>
            <button onClick={() => copy(true)}>{s.copyPrivate}</button>
            <p role="status">{notice}</p>
            <PrivateLink url={result.manage} />
            <a href="/contact/">Share feedback about making your card</a>
          </section>
        )}
        <p id="status" role="status" />
        <p id="terms" />
        <dialog id="review" aria-labelledby="reviewTitle">
          <div className="line">
            <strong id="reviewTitle">Team notes</strong>
            <button id="close">Done</button>
          </div>
          <div id="list" />
        </dialog>
        <section id="designs">
          <div className="line">
            <h2 tabIndex={-1} id="galleryTitle">
              All 12 farewell designs
            </h2>
            <button id="back" className="link">
              Back to editor ↑
            </button>
          </div>
          <p>
            Choose a free cover for your online card, or try any design in a
            photo book.
          </p>
          <div id="gallery" />
        </section>
      </div>
    </div>
  );
}
