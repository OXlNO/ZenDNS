'use strict';

/*
 * A tiny DNS client that talks to a server directly over UDP.
 *
 * Node's built-in dns.Resolver goes through the operating system resolver,
 * which caches answers. Measuring with it produced the same ~1 ms for every
 * server, because the second and later lookups were served straight out of
 * the Windows DNS cache instead of travelling to the server at all.
 *
 * This module builds the query packet by hand and reads the answer straight
 * off the socket, so every measured lookup really does travel to the server.
 */

// ---------------------------------------------------------------------------
// Packet building
// ---------------------------------------------------------------------------

/** Encode a domain name in DNS wire format (length-prefixed labels). */
function encodeName(name) {
  const out = [];
  for (const label of String(name).split('.')) {
    if (!label.length) continue;
    const b = Buffer.from(label, 'utf8');
    if (b.length > 63) throw new Error('label too long');
    out.push(Buffer.from([b.length]), b);
  }
  out.push(Buffer.from([0]));
  return Buffer.concat(out);
}

/** Decode a DNS name, following compression pointers. */
function decodeName(buf, offset) {
  const parts = [];
  let pos = offset;
  let jumps = 0;
  let end = -1;
  while (pos < buf.length) {
    const len = buf[pos];
    if (len === 0) { pos++; if (end < 0) end = pos; break; }
    if ((len & 0xC0) === 0xC0) {
      if (pos + 1 >= buf.length) break;
      const ptr = ((len & 0x3F) << 8) | buf[pos + 1];
      if (end < 0) end = pos + 2;
      pos = ptr;
      if (++jumps > 8) break;           // guard against a pointer loop
      continue;
    }
    const start = pos + 1;
    parts.push(buf.slice(start, start + len).toString('utf8'));
    pos = start + len;
  }
  if (end < 0) end = pos;
  return { name: parts.join('.'), end };
}

/**
 * Build a standard recursive query.
 * type: 1 = A, 28 = AAAA, 16 = TXT
 */
function buildQuery(name, type, id) {
  const header = Buffer.alloc(12);
  header.writeUInt16BE(id, 0);            // id
  header.writeUInt16BE(0x0100, 2);        // flags: recursion desired
  header.writeUInt16BE(1, 4);             // qdcount
  header.writeUInt16BE(0, 6);             // ancount
  header.writeUInt16BE(0, 8);             // nscount
  header.writeUInt16BE(0, 10);            // arcount
  const qtype = Buffer.alloc(4);
  qtype.writeUInt16BE(type, 0);
  qtype.writeUInt16BE(1, 2);              // class IN
  return Buffer.concat([header, encodeName(name), qtype]);
}

/** Pull the answers out of a response packet. */
function parseAnswers(buf, wantType) {
  const out = [];
  if (buf.length < 12) return out;
  const flags = buf.readUInt16BE(2);
  const rcode = flags & 0x000F;
  const qd = buf.readUInt16BE(4);
  const an = buf.readUInt16BE(6);
  let off = 12;
  for (let i = 0; i < qd; i++) {
    const n = decodeName(buf, off);
    off = n.end + 4;
  }
  if (rcode !== 0) return out;
  for (let i = 0; i < an && off < buf.length; i++) {
    const n = decodeName(buf, off);
    off = n.end;
    if (off + 10 > buf.length) break;
    const type = buf.readUInt16BE(off);
    const rdlen = buf.readUInt16BE(off + 8);
    const rdataStart = off + 10;
    const rdata = buf.slice(rdataStart, rdataStart + rdlen);
    off = rdataStart + rdlen;
    if (type !== wantType) continue;
    if (type === 1 && rdlen === 4) out.push(rdata.join('.'));
    else if (type === 28 && rdlen === 16) {
      const seg = [];
      for (let k = 0; k < 16; k += 2) seg.push(rdata.readUInt16BE(k).toString(16));
      out.push(seg.join(':'));
    } else if (type === 16) {
      let p = 0;
      const parts = [];
      while (p < rdata.length) {
        const l = rdata[p];
        parts.push(rdata.slice(p + 1, p + 1 + l).toString('utf8'));
        p += l + 1;
      }
      out.push(parts.join(''));
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Querying
// ---------------------------------------------------------------------------

let idCounter = (Math.random() * 60000) | 0;

/**
 * Ask one server for one name, over UDP, and report how long it took.
 * Resolves with { ok, ms, answers } - it never rejects.
 */
function query(server, name, type, timeoutMs) {
  return new Promise(resolve => {
    const socket = require('dgram').createSocket('udp4');
    const id = (idCounter = (idCounter + 1) & 0xFFFF);
    const started = process.hrtime.bigint();
    let settled = false;

    const done = result => {
      if (settled) return;
      settled = true;
      try { socket.close(); } catch { }
      resolve(result);
    };

    const timer = setTimeout(() => {
      try { socket.close(); } catch { }
      done({ ok: false, ms: null, answers: [], timeout: true });
    }, timeoutMs);

    socket.on('error', err => {
      clearTimeout(timer);
      done({ ok: false, ms: null, answers: [], error: err.message });
    });

    socket.on('message', msg => {
      clearTimeout(timer);
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      if (msg.length < 12 || msg.readUInt16BE(0) !== id) {
        done({ ok: false, ms, answers: [], error: 'mismatch' });
        return;
      }
      const rcode = msg.readUInt16BE(2) & 0x000F;
      if (rcode !== 0) { done({ ok: false, ms, answers: [], rcode }); return; }
      const answers = parseAnswers(msg, type);
      done({ ok: answers.length > 0, ms, answers });
    });

    const packet = buildQuery(name, type, id);
    const family = String(server).includes(':') ? 6 : 4;
    if (family === 6) {
      // Node's dgram socket is IPv4 only; IPv6 servers are handled by the caller
      // falling back to the system resolver.
      done({ ok: false, ms: null, answers: [], error: 'ipv6-unsupported' });
      return;
    }
    socket.send(packet, 0, packet.length, 53, server, err => {
      if (err) { clearTimeout(timer); done({ ok: false, ms: null, answers: [], error: err.message }); }
    });
  });
}

module.exports = { query, buildQuery, parseAnswers, encodeName, decodeName };
