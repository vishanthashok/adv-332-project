export function signInPage(destination, error, ready) {
  const next = destination.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Sign in · Filmiq</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <style>
    :root {
      color-scheme: dark;
      font: 14px/1.5 "Inter", "Segoe UI", system-ui, sans-serif;
      color: #e5edf5;
      background: #111922;
      --line: #314455;
      --accent: #87c9ef;
      --muted: #a2b4c7;
      --mono: "IBM Plex Mono", "SFMono-Regular", Consolas, monospace;
    }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100dvh; display: grid; grid-template-rows: auto 1fr; }
    header { display: flex; gap: 10px; align-items: center; padding: 12px 22px; background: #151f29; border-bottom: 1px solid var(--line); }
    header img { width: 31px; height: 31px; }
    header strong { font-size: 24px; letter-spacing: -.06em; line-height: 1; }
    main { display: grid; place-items: center; padding: 22px; background-image: linear-gradient(#30435328 1px, transparent 1px), linear-gradient(90deg, #30435328 1px, transparent 1px); background-size: 36px 36px; }
    section { width: min(100%, 420px); border: 1px solid #405a70; border-radius: 5px; background: #1a2632; box-shadow: 0 16px 52px #070c1380; overflow: hidden; }
    .section-bar { display: flex; justify-content: space-between; align-items: center; gap: 10px; min-height: 42px; padding: 9px 15px; border-bottom: 1px solid var(--line); background: #223240; font-size: 12px; font-weight: 650; }
    .section-bar span { display: flex; align-items: center; gap: 6px; color: var(--accent); font: 10px var(--mono); text-transform: uppercase; letter-spacing: .08em; }
    .section-bar span::before { content: ""; display: inline-block; width: 6px; height: 6px; background: currentColor; border-radius: 2px; }
    .content { padding: clamp(17px, 5vw, 26px); }
    h1 { margin: 0; font-size: 28px; line-height: 1.15; letter-spacing: -.04em; }
    p { color: var(--muted); margin: 7px 0 19px; }
    label { display: grid; gap: 6px; margin-top: 13px; color: var(--muted); font-size: 12px; font-weight: 650; }
    input, button { font: inherit; border-radius: 4px; min-height: 42px; width: 100%; }
    input { background: #101923; border: 1px solid var(--line); color: #e5edf5; padding: 8px 10px; }
    :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    button { margin-top: 17px; border: 0; background: var(--accent); color: #102535; font-weight: 750; cursor: pointer; }
    button:hover { background: #b2def7; }
    .message { padding: 8px 10px; border: 1px solid #754950; border-radius: 4px; background: #352630; color: #f6b4b4; font-size: 12px; margin-bottom: 0; }
  </style>
</head>
<body>
  <header><img src="/favicon.svg" alt=""><strong>filmiq</strong></header>
  <main>
    <section aria-labelledby="title">
      <div class="section-bar">Workspace access <span>Private demo</span></div>
      <div class="content">
        <h1 id="title">Sign in to Filmiq</h1>
        ${ready ? '<p>Enter your demo email and password.</p>' : ''}
        ${error ? `<p class="message" role="alert">${error}</p>` : ''}
        ${ready ? `<form method="post" action="/sign-in">
          <input type="hidden" name="next" value="${next}">
          <label>Email <input name="email" type="email" autocomplete="username" maxlength="254" required></label>
          <label>Password <input name="password" type="password" autocomplete="current-password" maxlength="256" required></label>
          <button type="submit">Sign in</button>
        </form>` : ''}
      </div>
    </section>
  </main>
</body>
</html>`;
}
