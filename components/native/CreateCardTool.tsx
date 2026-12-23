"use client";
import { Album } from "../custom-design/Album";
import { Invite } from "./Farewell";
import { covers13, coverLabels } from "../custom-design/Cover13";
import "../custom-design/studio.css";
import "../custom-design/resume.css";
import { homeCreated } from "../Analytics";
import { track } from "@/lib/shipsite-events";
import { useRef, useState } from "react";
import { ToolFrame, Field, Fields, PrimaryAction } from "@/components/Layout";
import { Voices } from "../custom-design/Paper";
import { cardLink, PrivateLink, ResumeCard } from "./PrivateLink";
export function CreateCardTool({
  s,
  title,
  intro,
}: {
  intro?: string;
  title: string;
  s: Record<string, string>;
}) {
  const [recipient, setRecipient] = useState("");

  const [cover, setCover] = useState("riviera");
  const [prompt, setPrompt] = useState("");
  const [state, setState] = useState<"idle" | "working" | "success" | "error">(
    "idle",
  );
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    signingUrl: string;
    managementUrl: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const pending = useRef(false);
  const retry = useRef<{ body: string; key: string } | null>(null);
  const [privateNotice, setPrivateNotice] = useState("");
  function fail(message: string) {
    setError(message);
    setState("error");
  }
  const hasRecipient = recipient.trim().length > 0;
  function focusRecipient() {
    document.getElementById("recipient")?.focus();
  }

  async function create() {
    if (pending.current || state === "working" || result) return;
    if (!covers13.includes(cover)) return;
    if (!hasRecipient) return focusRecipient();
    pending.current = true;
    setState("working");
    setError("");
    try {
      const body = JSON.stringify({
        recipient,
        cover,
        prompt,
        funding: "free",
      });
      // Keep only this mounted form’s last request for an uncertain delivery.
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
      if (response.status === 429) return fail(s.createRate);
      if (response.status === 400 || response.status === 422)
        return fail(s.createInvalid);
      if (!response.ok && response.status !== 409) return fail(s.createError);
      const data = await response.json();
      if (response.status === 409) {
        retry.current = null;
        return fail(
          data?.error === "active_free_card_exists"
            ? s.activeCard
            : s.createError,
        );
      }
      const signingUrl = cardLink(data?.signing_link, "sign");
      const managementUrl = cardLink(data?.management_link, "manage");
      if (
        !signingUrl ||
        !managementUrl ||
        signingUrl.split("#")[1] === managementUrl.split("#")[1]
      )
        return fail(s.createError);
      retry.current = null;
      setResult({ signingUrl, managementUrl });
      setState("success");
      homeCreated();
    } catch (error) {
      fail(error instanceof SyntaxError ? s.createError : s.createNetwork);
    } finally {
      pending.current = false;
    }
  }
  async function copyManagement() {
    if (!result) return;
    setCopied(false);
    setError("");
    try {
      await navigator.clipboard.writeText(result.managementUrl);
      setPrivateNotice(s.privateCopied);
    } catch {
      setPrivateNotice("Select the private link above and copy it manually.");
    }
  }
  const locked = state === "working" || !!result;
  return (
    <>
      <div className="studioTitle">
        <h1>{title}</h1>
        <div className="headline">
          Make a farewell card <em>together.</em>
        </div>
        <p>{intro}</p>
      </div>
      <div className="workspace ss-full studio">
        <div>
          <div
            data-capability="create-card"
            data-operation="tool-spec"
            data-state={state}
            data-error={state === "error" ? "create_failed" : undefined}
          >
            <ToolFrame id="tool" state={state}>
              <div className="ss-tool-part">
                {!result && (
                  <>
                    <Fields>
                      <Field label={s.recipient} htmlFor="recipient">
                        <input
                          id="recipient"
                          onKeyDown={(e) => {
                            if (
                              e.key === "Enter" &&
                              !e.nativeEvent.isComposing
                            ) {
                              e.preventDefault();
                              if (!e.repeat) void create();
                            }
                          }}
                          disabled={state === "working" || !!result}
                          data-tool-input="recipient"
                          value={recipient}
                          onChange={(e) => setRecipient(e.target.value)}
                          maxLength={80}
                          placeholder={s.recipientHint}
                        />
                      </Field>
                    </Fields>
                    {error && (
                      <p role="alert">
                        {error}
                        {error === s.activeCard && (
                          <>
                            {" "}
                            <a href="/manage/">{s.openManagement}</a>.{" "}
                            {s.publishFirst}
                          </>
                        )}
                      </p>
                    )}
                    <div className="studioPick">
                      <div className="studioRow">
                        <select
                          aria-label="Cover"
                          id="field-cover"
                          data-tool-input="cover"
                          required
                          disabled={locked}
                          value={cover}
                          onChange={(e) => setCover(e.target.value)}
                        >
                          {covers13.map((id, i) => (
                            <option value={id} key={id}>
                              {coverLabels[i]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="studioQuick">
                        {covers13.map((id, i) => (
                          <button
                            key={id}
                            type="button"
                            disabled={locked}
                            aria-pressed={cover === id}
                            onClick={() => setCover(id)}
                          >
                            <img alt="" src={`/ac/studio-${i}.webp`} />
                            {coverLabels[i]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="capacity" role="status" data-plan-match>
                      Unlimited free cards and signatures. Five new cards per
                      hour per browser to prevent spam.
                    </div>
                    {hasRecipient ? (
                      <PrimaryAction
                        data-tool-action="run"
                        data-jtbd-action
                        aria-disabled={state === "working"}
                        onClick={() => void create()}
                      >
                        {state === "working" ? s.creating : s.create}
                      </PrimaryAction>
                    ) : (
                      <PrimaryAction onClick={focusRecipient}>
                        {s.addRecipient}
                      </PrimaryAction>
                    )}
                    {!locked && !hasRecipient && (
                      <button
                        type="button"
                        className="try-card"
                        data-shipsite-example
                        onClick={() => {
                          setError("");
                          setRecipient(s.exampleRecipient);
                          setCover("meadow");
                          setState("idle");
                        }}
                      >
                        {s.tryCard}
                      </button>
                    )}
                    <ResumeCard />
                    {state === "working" && <p role="status">{s.saving}</p>}
                  </>
                )}
                {result && (
                  <div data-tool-output data-state="success" role="status">
                    <h2>{s.ready}</h2>
                    <p>
                      Free card for <bdi>{recipient.trim()}</bdi>
                    </p>
                    <strong>Share with signers</strong>
                    <Field label={s.signingLink} htmlFor="field-signingLink">
                      <input
                        id="field-signingLink"
                        readOnly
                        value={result.signingUrl}
                      />
                    </Field>
                    <p>{s.shareWarning}</p>
                    <button
                      className="ss-primary"
                      onClick={async () => {
                        setPrivateNotice("");
                        setError("");
                        try {
                          await navigator.clipboard.writeText(
                            result.signingUrl,
                          );
                          setCopied(true);
                          track("export", { format: "signing_link" });
                        } catch {
                          setError(s.copyError);
                        }
                      }}
                    >
                      {copied ? s.copied : s.copySigning}
                    </button>
                    {error && <p role="alert">{error}</p>}
                    <Invite recipient={recipient} url={result.signingUrl} />
                    <hr />
                    <h3>Private management link · Do not share</h3>
                    <Field label={s.managementLink} htmlFor="private-url">
                      <input
                        id="private-url"
                        readOnly
                        value={result.managementUrl}
                        onFocus={(e) => e.target.select()}
                      />
                    </Field>
                    <p>
                      <strong>{s.managementWarning}</strong>
                    </p>
                    <p>
                      <button
                        className="ss-secondary"
                        onClick={() => location.assign(result.managementUrl)}
                      >
                        {s.openManagement}
                      </button>
                    </p>
                    <button
                      type="button"
                      className="ss-secondary"
                      onClick={copyManagement}
                    >
                      {s.copyPrivate}
                    </button>
                    {privateNotice && <p>{privateNotice}</p>}
                    <PrivateLink url={result.managementUrl} />
                    <a href="/contact/">
                      Share feedback about making your card
                    </a>
                  </div>
                )}
              </div>
              {!result && (
                <details className="ss-tool-more">
                  <summary>{s.more}</summary>
                  <div className="ss-tool-part">
                    <Field label={s.prompt} htmlFor="field-prompt">
                      <textarea
                        id="field-prompt"
                        disabled={state === "working" || !!result}
                        data-tool-input="prompt"
                        value={prompt}
                        maxLength={500}
                        onChange={(e) => setPrompt(e.target.value)}
                      />
                    </Field>
                  </div>
                </details>
              )}
            </ToolFrame>
          </div>
        </div>
        <div className="gSample" id="sample-card">
          <small>Live preview · sample messages</small>
          <Album
            cover={cover}
            recipient={recipient}
            messages={[
              { name: "Mia", message: "We’ll miss your morning stories!" },
              { name: "Leo", message: "Here’s to your next adventure!" },
            ]}
          />
          <a className="gJump" href="#tool">
            Back to my card ↑
          </a>
        </div>
      </div>
      {!result && (
        <section className="studioShelf" id="designs">
          <h2>Turn the team’s notes into a farewell book</h2>
          <p>
            After publishing, open your private management page to make a book
            with the same messages. No retyping. Your online card stays free.
          </p>
          <p>
            <a href="/keepsake/" target="_blank" rel="noopener noreferrer">
              Explore all 12 book designs with sample notes ↗
            </a>
          </p>
        </section>
      )}
      <Voices />
    </>
  );
}
