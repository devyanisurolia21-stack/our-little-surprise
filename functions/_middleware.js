
const encoder = new TextEncoder();

async function sign(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(value)
  );

  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function validCookie(cookie, secret) {
  if (!cookie) return false;

  const match = cookie.split(";")
    .map(v => v.trim())
    .find(v => v.startsWith("anniv_access="));

  if (!match) return false;

  const token = decodeURIComponent(
    match.slice("anniv_access=".length)
  );

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const expiry = Number(parts[0]);

  if (!Number.isFinite(expiry) ||
      expiry < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expected = await sign(parts[0], secret);
  return parts[1] === expected;
}

function loginPage(message = "") {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#35121d">
<title>A private surprise</title>
<style>
*{box-sizing:border-box}
body{
 margin:0;min-height:100vh;display:grid;place-items:center;
 background:radial-gradient(ellipse at center,#592333,#260d16);
 color:#f2e5d2;font-family:Georgia,serif;padding:24px
}
.card{
 width:min(100%,390px);text-align:center;
 border:1px solid #966a68;padding:38px 28px;
 background:#35121de8;box-shadow:0 20px 70px #10060a66
}
.heart{font-size:32px;color:#d7a69b}
.eyebrow{font:10px Arial,sans-serif;letter-spacing:.2em;color:#d1aa9c;margin:16px 0}
.title{font-size:35px;font-weight:normal;line-height:1.1;margin:10px 0}
.sub{font-size:17px;color:#d1b3a8;line-height:1.5}
input{
 width:100%;padding:14px;margin:20px 0 12px;
 background:#f7eddf;border:1px solid #c9aa98;
 color:#35121d;font-size:16px
}
button{
 width:100%;padding:14px;border:0;
 background:#9b5960;color:white;
 letter-spacing:.12em;text-transform:uppercase;cursor:pointer
}
.error{color:#f2aaa7;font:13px Arial,sans-serif;min-height:18px}
</style>
</head>
<body>
<main class="card">
<div class="heart">♡</div>
<p class="eyebrow">A LITTLE SOMETHING FOR YOU</p>
<h1 class="title">A note, just for you.</h1>
<p class="sub">Some things are meant for two.
Enter the password to open yours.</p>
<form method="POST" action="/login">
<input name="password" type="password"
placeholder="Enter your password"
autocomplete="current-password" required autofocus>
<button type="submit">Open my surprise</button>
</form>
<p class="error">${message}</p>
</main>
</body>
</html>`;
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  if (!env.ANNIVERSARY_PASSWORD || !env.COOKIE_SECRET) {
    return new Response(
      "Site setup incomplete. Configure the private hosting secrets.",
      { status: 503 }
    );
  }

  if (url.pathname === "/login" && request.method === "POST") {
    const form = await request.formData();
    const supplied = String(form.get("password") || "");

    if (supplied !== env.ANNIVERSARY_PASSWORD) {
      return new Response(
        loginPage("That password didn't work. Please try again."),
        {
          status: 401,
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store"
          }
        }
      );
    }

    const expiry = String(
      Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 14
    );

    const signature = await sign(expiry, env.COOKIE_SECRET);

    return new Response(null, {
      status: 303,
      headers: {
        "Location": "/",
        "Set-Cookie":
          `anniv_access=${encodeURIComponent(expiry + "." + signature)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=1209600`,
        "Cache-Control": "no-store"
      }
    });
  }

  if (url.pathname === "/logout") {
    return new Response(loginPage(), {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "Set-Cookie":
          "anniv_access=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0",
        "Cache-Control": "no-store"
      }
    });
  }

  if (!(await validCookie(
    request.headers.get("Cookie"),
    env.COOKIE_SECRET
  ))) {
    return new Response(loginPage(), {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store"
      }
    });
  }

  return context.next();
}
