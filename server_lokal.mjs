import http from "node:http";
import { readFile } from "node:fs/promises";

http.createServer(async (req, res) => {
  const kirim = (kode, isi, jenis = "application/json") => {
    res.writeHead(kode, { "Content-Type": jenis, "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Private-Network": "true" });
    res.end(isi);
  };
  try {
    const path = req.url.split("?")[0];
    if (req.method === "OPTIONS") return kirim(204);
    if (path === "/health") {
      const t = Math.floor(Date.now() / 1000);
      const cek = u => fetch("https://indodax.com" + u, { signal: AbortSignal.timeout(15000) }).then(r => r.status, () => 504);
      const summaries = await cek("/api/summaries");
      const history = await cek(`/tradingview/history_v2?symbol=BTCIDR&tf=60&from=${t - 36000}&to=${t}`);
      return kirim(200, JSON.stringify({ ok: summaries === 200 && history === 200, summaries, history }));
    }
    if (path === "/api/summaries" || path === "/tradingview/history_v2") {
      const r = await fetch("https://indodax.com" + req.url, { signal: AbortSignal.timeout(15000) });
      return kirim(r.status, await r.text());
    }
    if (path === "/" || path === "/index.html")
      return kirim(200, await readFile(new URL("./index.html", import.meta.url)), "text/html; charset=utf-8");
    kirim(404, '{"error":"tidak ada"}');
  } catch (e) {
    kirim(502, JSON.stringify({ error: e.message }));
  }
}).listen(Number(process.env.PORT) || 8790, "127.0.0.1", () => console.log("Jalan. Buka http://localhost:8790"));
