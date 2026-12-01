// Star Catcher — Tangkap Bintang!
// A tiny browser game built from ONE prompt by an AI agent, for make.fun's
// "The agent builds a game from one prompt" bounty ($100 in USDC).
//
// Prompt (user, verbatim): "gas garap gawe o video seng apik"
// Game: catch falling stars with your basket, dodge red meteors,
// 60 seconds, 3 lives, levels speed up every 100 points.
// Combo bonus, particles, gradient night sky — all in one HTML file.
//
// Default run (what the make.fun harness does, Node 22, stdlib only,
// no dependencies, no network): copy POST.json to /output and exit.
//   node main.ts
// Play the game: open game/index.html in any browser, or serve it:
//   node main.ts --serve [port]   # serves http://127.0.0.1:8123
// Play with mouse / arrow keys / touch. ?autoplay=1 watches it play itself
// (that is how the video's gameplay was recorded).

import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const gameDir = join(root, "game");

async function copyPostJson() {
  const post = await readFile(join(root, "POST.json"));
  JSON.parse(post.toString("utf-8")); // must be valid JSON naming the X post
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  try {
    await mkdir(outDir, { recursive: true });
  } catch {
    // sandbox without /output: fall back to a local output dir
    await mkdir(join(root, "output"), { recursive: true });
  }
  const target = join(outDir, "POST.json");
  try {
    await writeFile(target, post);
  } catch {
    await writeFile(join(root, "output", "POST.json"), post);
    console.log("wrote ./output/POST.json (no /output available)");
    return;
  }
  console.log(`wrote ${target}`);
}

function serve(port) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (url.pathname !== "/" && url.pathname !== "/index.html") {
        res.writeHead(404, { "content-type": "text/plain" });
        res.end("not found — only / exists\n");
        return;
      }
      const html = await readFile(join(gameDir, "index.html"));
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "content-length": html.length,
      });
      res.end(html);
    } catch {
      res.writeHead(500, { "content-type": "text/plain" });
      res.end("game file missing\n");
    }
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`Star Catcher running at http://127.0.0.1:${port}`);
    console.log("Play with mouse / arrow keys / touch. ?autoplay=1 watches it play itself.");
  });
}

const args = process.argv.slice(2);
if (args[0] === "--serve") {
  serve(Number(args[1] ?? 8123));
} else {
  await copyPostJson();
}
