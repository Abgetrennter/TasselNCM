import fs from "node:fs";
import path from "node:path";

function parseArgs(argv) {
  const args = { _: [], port: 9229, urlMatch: "pub/app.html" };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--port" && i + 1 < argv.length) {
      args.port = Number(argv[++i]);
    } else if (token === "--url-match" && i + 1 < argv.length) {
      args.urlMatch = argv[++i];
    } else {
      args._.push(token);
    }
  }
  return args;
}

async function fetchTargetsWithRetry(port, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      if (res.ok) {
        return await res.json();
      }
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(
    `Failed to connect to CDP endpoint http://127.0.0.1:${port}/json: ${lastError?.message ?? "timeout"}`,
  );
}

function pickTarget(targets, urlMatch) {
  const pages = targets.filter((t) => t.type === "page" && t.webSocketDebuggerUrl);
  const exact = pages.find(
    (t) => typeof t.url === "string" && t.url.toLowerCase().includes(urlMatch.toLowerCase()),
  );
  if (exact) {
    return exact;
  }
  if (pages.length > 0) {
    return pages[0];
  }
  throw new Error(
    `No debuggable page target found (total targets=${targets.length}, urlMatch=${urlMatch})`,
  );
}

async function cdpCall(wsUrl, method, params = {}, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const id = 1;
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try {
          ws.close();
        } catch {}
        reject(new Error(`CDP call ${method} timed out after ${timeoutMs}ms`));
      }
    }, timeoutMs);

    const finish = (err, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        ws.close();
      } catch {}
      if (err) reject(err);
      else resolve(value);
    };

    ws.addEventListener("open", () => {
      ws.send(JSON.stringify({ id, method, params }));
    });

    ws.addEventListener("message", (event) => {
      try {
        const msg = JSON.parse(String(event.data));
        if (msg.id !== id) return;
        if (msg.error) {
          finish(new Error(`CDP error (${msg.error.code}): ${msg.error.message}`));
        } else {
          finish(null, msg.result);
        }
      } catch (err) {
        finish(err);
      }
    });

    ws.addEventListener("error", (event) => {
      finish(new Error(`CDP WebSocket error: ${event.message ?? "connection failed"}`));
    });
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = args._[0];

  if (!cmd || !["targets", "eval", "reload", "screenshot"].includes(cmd)) {
    console.error(
      "Usage: node scripts/cdp.mjs <targets|eval <expr>|reload|screenshot <out.png>> [--port 9229] [--url-match pub/app.html]",
    );
    process.exit(1);
  }

  const targets = await fetchTargetsWithRetry(args.port);
  if (cmd === "targets") {
    console.log(JSON.stringify(targets, null, 2));
    return;
  }

  const target = pickTarget(targets, args.urlMatch);
  const wsUrl = target.webSocketDebuggerUrl;

  if (cmd === "eval") {
    const expression = args._[1];
    if (!expression) {
      throw new Error("Missing JS expression for eval");
    }
    const result = await cdpCall(wsUrl, "Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result?.exceptionDetails) {
      const desc =
        result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        "Evaluation failed";
      console.error(desc);
      process.exit(1);
    }
    const val = result?.result?.value;
    if (val === undefined && result?.result?.description) {
      console.log(result.result.description);
    } else {
      console.log(JSON.stringify(val, null, 2));
    }
    return;
  }

  if (cmd === "reload") {
    await cdpCall(wsUrl, "Page.reload", { ignoreCache: true });
    console.log(`Reloaded ${target.url}`);
    return;
  }

  if (cmd === "screenshot") {
    const outPath = args._[1];
    if (!outPath) {
      throw new Error("Missing output file path for screenshot");
    }
    const result = await cdpCall(wsUrl, "Page.captureScreenshot", {
      format: "png",
    });
    const absOut = path.resolve(outPath);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, Buffer.from(result.data, "base64"));
    console.log(`Saved screenshot -> ${absOut}`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
