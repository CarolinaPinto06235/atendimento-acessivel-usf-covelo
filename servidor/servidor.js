#!/usr/bin/env node
/*
  Atendimento Acessível · USF Covelo — servidor local
  ---------------------------------------------------
  Corre no computador do secretariado, dentro da rede da USF.
  - Serve a aplicação ao ecrã tátil, ao secretariado e ao ecrã da sala de espera.
  - Passa as mensagens em tempo real entre eles (conversa, entradas, pedidos, chamadas de voz).
  - Guarda tudo APENAS em memória: ao desligar o servidor, nada fica gravado (proteção de dados).
  Não precisa de instalar pacotes: só do Node.js (versão 18 ou mais recente).

  Iniciar:   node servidor/servidor.js            (porta 8080)
             set PORTA=9000 && node servidor/servidor.js   (outra porta, no Windows)
*/
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");

const PORTA = Number(process.env.PORTA || process.env.PORT || 8080);
const RAIZ = path.resolve(__dirname, "..");
const VERSAO = "1.0";
const MAX_CORPO = 1024 * 1024; // 1 MB por mensagem

const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json", ".png": "image/png",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".mp4": "video/mp4", ".m4v": "video/mp4", ".mov": "video/quicktime", ".webm": "audio/webm", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".wav": "audio/wav", ".ogg": "audio/ogg", ".md": "text/plain; charset=utf-8"
};
/* Ficheiros que nunca são servidos */
const PROIBIDO = /(^|[\\/])(\.git|servidor|instalar|node_modules|dados)([\\/]|$)|(^|[\\/])\./;

/* Ficheiros carregados pelo secretariado: gravações da voz do telefone (audios/) e vídeos do intérprete (videos/).
   Não têm dados pessoais, por isso ficam guardados no disco. */
const MEDIA = {
  audio: {pasta: path.join(RAIZ, "audios"), ext: ["mp3", "m4a", "wav", "ogg", "webm"], max: 15 * 1024 * 1024, aviso: "audios"},
  video: {pasta: path.join(RAIZ, "videos"), ext: ["mp4", "webm", "mov", "m4v"], max: 300 * 1024 * 1024, aviso: "videos"}
};
const PASTA_AUDIOS = MEDIA.audio.pasta;
const ID_MEDIA = /^[a-z0-9_-]{1,48}$/;
const local = req => ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);
function listaMedia(tipo) {
  const m = MEDIA[tipo], out = {}, re = new RegExp("^([a-z0-9_-]{1,48})\\.(" + m.ext.join("|") + ")$");
  try {
    for (const f of fs.readdirSync(m.pasta)) {
      const r = re.exec(f); if (!r) continue;
      out[r[1]] = path.basename(m.pasta) + "/" + f + "?v=" + Math.round(fs.statSync(path.join(m.pasta, f)).mtimeMs);
    }
  } catch (e) {}
  return out;
}
const listaAudios = () => listaMedia("audio");
function apagarMedia(tipo, id) { for (const e of MEDIA[tipo].ext) { try { fs.unlinkSync(path.join(MEDIA[tipo].pasta, id + "." + e)); } catch (err) {} } }
/* Guarda o ficheiro à medida que chega (sem o guardar todo na memória) */
function receberFicheiro(req, destino, max) {
  return new Promise((ok, falha) => {
    const tmp = destino + ".parte"; let tam = 0, fim = false;
    const out = fs.createWriteStream(tmp);
    const erro = e => { if (fim) return; fim = true; out.destroy(); try { fs.unlinkSync(tmp); } catch (x) {} falha(e); };
    req.on("data", d => { tam += d.length; if (tam > max) { erro(new Error("grande")); req.destroy(); } });
    req.on("error", erro);
    out.on("error", erro);
    out.on("finish", () => { if (fim) return; fim = true; if (!tam) { try { fs.unlinkSync(tmp); } catch (x) {} return falha(new Error("vazio")); } fs.renameSync(tmp, destino); ok(tam); });
    req.pipe(out);
  });
}

/* Textos do ecrã alterados pelo secretariado: ficam em dados/conteudos-ecra.json (não têm dados pessoais) */
const crypto = require("crypto");
const PASTA_DADOS = path.join(RAIZ, "dados");
const FICH_CONTEUDOS = path.join(PASTA_DADOS, "conteudos-ecra.json");
function hashSecretariado() {
  try {
    const html = fs.readFileSync(path.join(RAIZ, "index.html"), "utf8");
    const salt = /const SALT = "([^"]+)"/.exec(html), h = /secretariado: "([0-9a-f]{64})"/.exec(html);
    return salt && h ? {salt: salt[1], hash: h[1]} : null;
  } catch (e) { return null; }
}
function palavraPasseCerta(pw) {
  const h = hashSecretariado(); if (!h || !pw) return false;
  const calc = crypto.createHash("sha256").update(h.salt + "secretariado:" + String(pw).trim()).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(calc), Buffer.from(h.hash));
}
function lerConteudos() { try { return JSON.parse(fs.readFileSync(FICH_CONTEUDOS, "utf8")); } catch (e) { return {}; } }
let falhasPw = 0, esperaPw = 0;

let estado = null;                 // último estado partilhado {rev, next, chats, reqs, entradas, calls}
const clientes = new Map();        // id -> {res, funcao, presenca, desde}

function enviar(res, m) { try { res.write("data: " + JSON.stringify(m) + "\n\n"); } catch (e) {} }
function difundir(m, excetoId) { for (const [id, c] of clientes) if (id !== excetoId) enviar(c.res, m); }
function listaClientes() { return [...clientes.values()].map(c => ({funcao: c.funcao, presenca: c.presenca || null})); }
function avisarLigados() { difundir({type: "peers", lista: listaClientes()}); }

function lerCorpo(req, max, binario) {
  return new Promise((ok, falha) => {
    let tam = 0; const partes = [];
    req.on("data", d => { tam += d.length; if (tam > (max || MAX_CORPO)) { falha(new Error("grande")); req.destroy(); } else partes.push(d); });
    req.on("end", () => ok(binario ? Buffer.concat(partes) : Buffer.concat(partes).toString("utf8")));
    req.on("error", falha);
  });
}

function json(res, codigo, obj) { res.writeHead(codigo, {"Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store"}); res.end(JSON.stringify(obj)); }

async function api(req, res, url) {
  if (url.pathname === "/api/estado") return json(res, 200, {ok: true, app: "atendimento-usf-covelo", versao: VERSAO, ligados: listaClientes().map(c => c.funcao)});

  if (url.pathname === "/api/eventos" && req.method === "GET") {
    const id = String(url.searchParams.get("id") || "").slice(0, 40) || Math.random().toString(36).slice(2);
    const funcao = String(url.searchParams.get("funcao") || "").slice(0, 20);
    res.writeHead(200, {"Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", "Connection": "keep-alive", "X-Accel-Buffering": "no"});
    res.write("retry: 2000\n\n");
    const antigo = clientes.get(id); if (antigo) { try { antigo.res.end(); } catch (e) {} }
    clientes.set(id, {res, funcao, presenca: null, desde: Date.now()});
    if (estado) enviar(res, {type: "state", data: estado});
    for (const [oid, c] of clientes) if (oid !== id && c.presenca) enviar(res, {type: "presence", p: c.presenca});
    avisarLigados();
    const batida = setInterval(() => { try { res.write(": ok\n\n"); } catch (e) {} }, 20000);
    req.on("close", () => { clearInterval(batida); const c = clientes.get(id); if (c && c.res === res) { clientes.delete(id); avisarLigados(); } });
    return;
  }

  if (url.pathname === "/api/enviar" && req.method === "POST") {
    let m;
    try { m = JSON.parse(await lerCorpo(req)); } catch (e) { return json(res, 400, {ok: false}); }
    if (!m || typeof m !== "object") return json(res, 400, {ok: false});
    const de = String(m.de || "").slice(0, 40);
    const c = clientes.get(de);
    if (m.type === "state" && m.data && typeof m.data === "object") {
      if (!estado || Number(m.data.rev) > Number(estado.rev || 0)) { estado = m.data; difundir({type: "state", data: estado}, de); }
    } else if (m.type === "presence" && m.p && typeof m.p === "object") {
      if (c) { c.presenca = m.p; if (m.p.funcao) c.funcao = String(m.p.funcao).slice(0, 20); }
      difundir({type: "presence", p: m.p}, de);
    } else if (m.type === "typing") {
      difundir({type: "typing"}, de);
    } else if (m.type === "rtc" && m.m && typeof m.m === "object") {
      const sinal = Object.assign({}, m.m, {de});
      if (sinal.para && clientes.has(sinal.para)) enviar(clientes.get(sinal.para).res, {type: "rtc", m: sinal});
      else for (const [oid, o] of clientes) if (oid !== de && (!sinal.to || o.funcao === sinal.to)) enviar(o.res, {type: "rtc", m: sinal});
    } else if (m.type === "hello") {
      if (c && estado) enviar(c.res, {type: "state", data: estado});
    }
    return json(res, 200, {ok: true});
  }
  if (url.pathname === "/api/audios" && req.method === "GET") return json(res, 200, listaMedia("audio"));
  if (url.pathname === "/api/videos" && req.method === "GET") return json(res, 200, listaMedia("video"));

  const rm = /^\/api\/(audio|video)$/.exec(url.pathname);
  if (rm && (req.method === "POST" || req.method === "DELETE")) {
    const tipo = rm[1], m = MEDIA[tipo];
    let pw = ""; try { pw = decodeURIComponent(String(req.headers["x-palavra-passe"] || "")); } catch (e) {}
    if (!local(req) && !palavraPasseCerta(pw)) return json(res, 403, {ok: false, erro: "Palavra-passe do secretariado em falta ou errada."});
    const id = String(url.searchParams.get("id") || ""), ext = String(url.searchParams.get("ext") || "").toLowerCase();
    if (!ID_MEDIA.test(id)) return json(res, 400, {ok: false});
    if (req.method === "DELETE") { apagarMedia(tipo, id); difundir({type: m.aviso}); return json(res, 200, {ok: true}); }
    if (!m.ext.includes(ext)) return json(res, 400, {ok: false, erro: "Formato não aceite."});
    fs.mkdirSync(m.pasta, {recursive: true});
    const destino = path.join(m.pasta, id + "." + ext + ".novo");
    try { await receberFicheiro(req, destino, m.max); } catch (e) { return json(res, e.message === "grande" ? 413 : 400, {ok: false}); }
    apagarMedia(tipo, id);
    fs.renameSync(destino, path.join(m.pasta, id + "." + ext));
    difundir({type: m.aviso});
    return json(res, 200, {ok: true});
  }

  if (url.pathname === "/api/conteudos" && req.method === "GET") return json(res, 200, lerConteudos());
  if (url.pathname === "/api/conteudos" && req.method === "POST") {
    if (Date.now() < esperaPw) return json(res, 429, {ok: false, erro: "Demasiadas tentativas. Aguarde um minuto."});
    let m;
    try { m = JSON.parse(await lerCorpo(req, 2 * 1024 * 1024)); } catch (e) { return json(res, 400, {ok: false}); }
    if (!m || !palavraPasseCerta(m.pw)) { if (++falhasPw >= 5) { esperaPw = Date.now() + 60000; falhasPw = 0; } return json(res, 403, {ok: false, erro: "Palavra-passe errada."}); }
    falhasPw = 0;
    if (!m.data || typeof m.data !== "object") return json(res, 400, {ok: false});
    fs.mkdirSync(PASTA_DADOS, {recursive: true});
    const tmp = FICH_CONTEUDOS + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(m.data)); fs.renameSync(tmp, FICH_CONTEUDOS);   // escrita segura: nunca fica um ficheiro a meio
    difundir({type: "conteudos"});
    return json(res, 200, {ok: true});
  }

  if (url.pathname === "/api/audio" && (req.method === "POST" || req.method === "DELETE")) {
    if (!local(req)) return json(res, 403, {ok: false, erro: "As gravações só se mudam no computador do servidor."});
    const id = String(url.searchParams.get("id") || ""), ext = String(url.searchParams.get("ext") || "").toLowerCase();
    if (!ID_AUDIO.test(id)) return json(res, 400, {ok: false});
    if (req.method === "DELETE") { apagarAudio(id); difundir({type: "audios"}); return json(res, 200, {ok: true}); }
    if (!EXT_AUDIO.includes(ext)) return json(res, 400, {ok: false});
    let corpo;
    try { corpo = await lerCorpo(req, 10 * 1024 * 1024, true); } catch (e) { return json(res, 413, {ok: false}); }
    if (!corpo.length) return json(res, 400, {ok: false});
    fs.mkdirSync(PASTA_AUDIOS, {recursive: true});
    apagarAudio(id);
    fs.writeFileSync(path.join(PASTA_AUDIOS, id + "." + ext), corpo);
    difundir({type: "audios"});
    return json(res, 200, {ok: true});
  }
  json(res, 404, {ok: false});
}

function ficheiro(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith("/")) rel += "index.html";
  const alvo = path.resolve(RAIZ, "." + rel);
  if (!alvo.startsWith(RAIZ + path.sep) || PROIBIDO.test(path.relative(RAIZ, alvo))) { res.writeHead(404); return res.end("Não encontrado"); }
  fs.stat(alvo, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, {"Content-Type": "text/plain; charset=utf-8"}); return res.end("Não encontrado"); }
    let tipo = TIPOS[path.extname(alvo).toLowerCase()] || "application/octet-stream";
    if (/[\\/]videos[\\/][^\\/]+\.webm$/i.test(alvo)) tipo = "video/webm";
    const cab = {"Content-Type": tipo, "Cache-Control": /\.(html|js|webmanifest)$/.test(alvo) ? "no-cache" : "max-age=3600", "X-Content-Type-Options": "nosniff"};
    const intervalo = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (intervalo) {   // vídeos: permitir avançar/recuar
      const ini = intervalo[1] ? Number(intervalo[1]) : 0, fim = intervalo[2] ? Math.min(Number(intervalo[2]), st.size - 1) : st.size - 1;
      if (ini >= st.size || ini > fim) { res.writeHead(416, {"Content-Range": `bytes */${st.size}`}); return res.end(); }
      res.writeHead(206, Object.assign(cab, {"Content-Range": `bytes ${ini}-${fim}/${st.size}`, "Accept-Ranges": "bytes", "Content-Length": fim - ini + 1}));
      if (req.method === "HEAD") return res.end();
      return fs.createReadStream(alvo, {start: ini, end: fim}).pipe(res);
    }
    res.writeHead(200, Object.assign(cab, {"Content-Length": st.size, "Accept-Ranges": "bytes"}));
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(alvo).pipe(res);
  });
}

const servidor = http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, "http://localhost"); } catch (e) { res.writeHead(400); return res.end(); }
  if (url.pathname.startsWith("/api/")) return api(req, res, url).catch(() => json(res, 500, {ok: false}));
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
  ficheiro(req, res, url);
});

function enderecos() {
  const out = [];
  for (const lista of Object.values(os.networkInterfaces())) for (const a of lista || []) if (a.family === "IPv4" && !a.internal) out.push(a.address);
  return out;
}

servidor.listen(PORTA, "0.0.0.0", () => {
  const ips = enderecos();
  console.log("");
  console.log("  Atendimento Acessível · USF Covelo  (servidor " + VERSAO + ")");
  console.log("  ----------------------------------------------------------");
  console.log("  Secretariado (este computador):  http://localhost:" + PORTA + "/#secretariado");
  ips.forEach(ip => {
    console.log("  Ecrã tátil (outro computador):   http://" + ip + ":" + PORTA + "/#ecra");
    console.log("  Sala de espera:                  http://" + ip + ":" + PORTA + "/#sala");
  });
  if (!ips.length) console.log("  (Sem rede detetada: ligue este computador à rede da USF.)");
  console.log("");
  console.log("  Os dados ficam só em memória. Para parar: feche esta janela.");
  console.log("");
});
servidor.on("error", e => {
  if (e.code === "EADDRINUSE") console.error("A porta " + PORTA + " já está a ser usada. O servidor já deve estar a correr, ou escolha outra porta (PORTA=9000).");
  else console.error(e.message);
  process.exit(1);
});
