const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
const digest = async (value) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  )
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
const random = () => crypto.randomUUID() + crypto.randomUUID();
const cookie = (request, name) =>
  (request.headers.get("Cookie") || "")
    .split("; ")
    .find((v) => v.startsWith(name + "="))
    ?.slice(name.length + 1) || "";
const proofCookie = (state) => `__Host-gcm_oauth_${state}`;
const attemptHash = (state, proof) => digest(`${state}:${proof}`);
const safePath = (value) =>
  value?.startsWith("/") && !value.startsWith("//") ? value : "/";
const human = (message, status = 503) =>
  new Response(
    `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Groupcardmaker</title><body style="font:18px/1.6 system-ui;max-width:650px;margin:60px auto;padding:24px"><h1>Groupcardmaker</h1><p>${message}</p><a href="/">Return to the card maker</a></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html;charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );
export async function accountsApi(request, env) {
  const url = new URL(request.url),
    path = url.pathname,
    db = env.DB;
  if (path === "/api/_site/events") {
    if (request.method !== "POST")
      return json({ error: "method_not_allowed" }, 405);
    if (
      request.headers.get("DNT") === "1" ||
      request.headers.get("Sec-GPC") === "1"
    )
      return json({ ok: true });
    try {
      const body = await request.json();
      if (
        ![
          "/",
          "/pricing/",
          "/about/",
          "/contact/",
          "/privacy/",
          "/cookies/",
          "/terms/",
          "/refund/",
          "/refunds/",
        ].includes(body.path) ||
        ![
          "page_view",
          "export",
          "cta_click",
          "task_start",
          "task_complete",
          "task_error",
          "tool_start",
          "tool_success",
          "tool_error",
          "tool_result",
          "result_view",
          "paywall_view",
          "pricing_view",
          "stylesheet_error",
          "stylesheet_recovered",
        ].includes(body.name)
      )
        return json({ error: "invalid_input" }, 400);
      const props = {},
        sid = "";
      if (body.name === "page_view" && body.props?.entrance === true)
        props.entrance = true;
      if (
        request.headers.get("x-shipsite-probe") === "1" ||
        request.headers.has("x-shipsite-qa-visit")
      )
        props.probe = 1;
      if (db)
        await db
          .prepare(
            "INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)",
          )
          .bind(
            "evt_" + crypto.randomUUID().replaceAll("-", "").slice(0, 16),
            body.name.slice(0, 80),
            body.path.slice(0, 300),
            JSON.stringify(props),
            new Date().toISOString(),
            sid,
          )
          .run();
      return json({ ok: true });
    } catch {
      return json({ error: "invalid_input" }, 400);
    }
  }
  if (!path.startsWith("/api/auth/") && !path.startsWith("/api/pay/"))
    return null;
  const ready = !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  const session = cookie(request, "gcm_session");
  const user =
    session && db
      ? await db
          .prepare(
            "SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.hash=? AND expires_at>?",
          )
          .bind(await digest(session), Date.now())
          .first()
      : null;
  if (path === "/api/auth/config") return json({ sign_in_ready: ready });
  if (path === "/api/auth/me")
    return user
      ? json({
          signedIn: true,
          user: { email: user.email, name: user.name, picture: user.picture },
          plan: "free",
          subscription: false,
        })
      : json({ signedIn: false }, 401);
  if (path === "/api/auth/logout") {
    if (request.method !== "POST")
      return json({ error: "method_not_allowed" }, 405);
    if (
      request.headers.get("Origin") &&
      request.headers.get("Origin") !== url.origin
    )
      return json({ error: "invalid_origin" }, 403);
    if (session && db)
      await db
        .prepare("DELETE FROM sessions WHERE hash=?")
        .bind(await digest(session))
        .run();
    const headers = new Headers({ "Content-Type": "application/json" });
    headers.append(
      "Set-Cookie",
      "gcm_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
    );
    headers.append(
      "Set-Cookie",
      "shipsite_session_hint=; Path=/; Secure; SameSite=Lax; Max-Age=0",
    );
    return new Response(JSON.stringify({ ok: true }), { headers });
  }
  if (path === "/api/auth/google/start") {
    if (user)
      return Response.redirect(
        url.origin + safePath(url.searchParams.get("returnTo")),
        302,
      );
    if (!ready)
      return human(
        "Google sign-in is not connected yet. You can still create a free card and save its private management link.",
      );
    const state = random(),
      proof = random();
    await db
      .prepare(
        "INSERT INTO auth_states(hash,return_path,expires_at) VALUES(?,?,?)",
      )
      .bind(
        await attemptHash(state, proof),
        safePath(url.searchParams.get("returnTo")),
        Date.now() + 600000,
      )
      .run();
    const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    Object.entries({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: url.origin + "/api/auth/google/callback",
      response_type: "code",
      scope: "openid email profile",
      state,
    }).forEach(([k, v]) => target.searchParams.set(k, v));
    return new Response(null, {
      status: 302,
      headers: {
        Location: target.href,
        "Set-Cookie": `${proofCookie(state)}=${proof}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      },
    });
  }
  if (path === "/api/auth/google/callback") {
    if (!ready) return human("Google sign-in is not connected yet.");
    const state = url.searchParams.get("state");
    const proof =
      state &&
      /^[a-f0-9-]{72}$/.test(state) &&
      cookie(request, proofCookie(state));
    if (!proof)
      return human("This sign-in link is invalid. Please start again.", 400);
    const stored = await db
      .prepare(
        "DELETE FROM auth_states WHERE hash=? AND expires_at>? RETURNING *",
      )
      .bind(await attemptHash(state, proof), Date.now())
      .first();
    if (!stored)
      return human("This sign-in link expired. Please start again.", 400);
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code: url.searchParams.get("code") || "",
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: url.origin + "/api/auth/google/callback",
        grant_type: "authorization_code",
      }),
    });
    if (!res.ok)
      return human("Google could not complete sign-in. Please try again.", 400);
    const auth = await res.json();
    const infoResponse = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      { headers: { Authorization: "Bearer " + auth.access_token } },
    );
    if (!infoResponse.ok)
      return human("Google could not verify this account.", 400);
    const info = await infoResponse.json();
    if (!info.email_verified)
      return human("Please verify your Google email address first.", 400);
    await db
      .prepare(
        "INSERT INTO users(id,email,name,picture) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email,name=excluded.name,picture=excluded.picture",
      )
      .bind(info.sub, info.email, info.name || "", info.picture || "")
      .run();
    const value = random();
    await db
      .prepare("INSERT INTO sessions(hash,user_id,expires_at) VALUES(?,?,?)")
      .bind(await digest(value), info.sub, Date.now() + 2592000000)
      .run();
    const headers = new Headers({ Location: url.origin + stored.return_path });
    headers.append(
      "Set-Cookie",
      `${proofCookie(state)}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    );
    headers.append(
      "Set-Cookie",
      `gcm_session=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`,
    );
    headers.append(
      "Set-Cookie",
      "shipsite_session_hint=1; Path=/; Secure; SameSite=Lax; Max-Age=2592000",
    );
    return new Response(null, { status: 302, headers });
  }
  if (path === "/api/pay/plan")
    return json({
      tier: "free",
      free_active_limit: null,
      free_capacity: null,
      team_remaining: 0,
      reset_at: null,
      paid_until: null,
      plans: {
        free: {
          capacity: null,
          active_cards: null,
          unlimited: true,
          designs: 3,
          print: false,
        },
        keepsake: { designs: 12, proposed_price_usd: 1.99, preview_only: true, import_published:true },
      },
      billing_ready: false,
    });
  if (path === "/api/pay/status")
    return json({
      keysBound: env.SHIPSITE_ENVIRONMENT === 'production'
        ? Boolean(env.PAYMENT_MERCHANT_ID && env.PAYMENT_PRIVATE_KEY)
        : Boolean(env.PAYMENT_TEST_MERCHANT_ID && env.PAYMENT_TEST_PRIVATE_KEY),
      storeConfigured: Boolean(env.WAFFO_STORE_ID),
      billing_ready: false,
      checkoutEnabled: false,
      webhookEnabled: false,
      mode: env.SHIPSITE_ENVIRONMENT === "production" ? "live" : "test",
      project: env.SHIPSITE_PROJECT_ID,
      products: [],
    });
  if (path === "/api/pay/webhook")
    return json({ error: "waffo_not_connected" }, 503);
  if (path === "/api/pay/return")
    return Response.redirect(url.origin + "/manage/", 302);
  if (path === "/api/pay/checkout" || path === "/api/pay/portal")
    return human(
      "Payments are not connected yet. No charge has been made. You can continue using a free card.",
    );
  return json({ error: "not_found" }, 404);
}
