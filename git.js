"use strict";
/* Git de práctica: una terminal con los comandos de Git y los pocos de la consola que
   hacen falta para crear y mirar archivos. Todo existe solo en la memoria. Los
   mensajes y hasta los códigos de cada commit son los que daría Git de verdad:
   "npm run git" ejecuta los mismos comandos con el Git instalado y los compara. */

const createGit = (() => {
  // ===== SHA-1, con el que Git les pone nombre a las cosas =====
  const encoder = new TextEncoder();
  function sha1(bytes) {
    const size = bytes.length, words = new Uint32Array((((size + 8) >> 6) + 1) << 4), w = new Uint32Array(80);
    for (let i = 0; i < size; i++) words[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
    words[size >> 2] |= 0x80 << (24 - (size % 4) * 8);
    words[words.length - 1] = size * 8;
    let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    const roll = (x, n) => (x << n) | (x >>> (32 - n));
    for (let at = 0; at < words.length; at += 16) {
      let [a, b, c, d, e] = h;
      for (let i = 0; i < 80; i++) {
        w[i] = i < 16 ? words[at + i] : roll(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
        const f = i < 20 ? ((b & c) | (~b & d)) + 0x5a827999 : i < 40 ? (b ^ c ^ d) + 0x6ed9eba1 : i < 60 ? ((b & c) | (b & d) | (c & d)) + 0x8f1bbcdc : (b ^ c ^ d) + 0xca62c1d6;
        [a, b, c, d, e] = [(roll(a, 5) + f + e + w[i]) | 0, a, roll(b, 30), c, d];
      }
      h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d, h[4] + e].map(x => x | 0);
    }
    return h.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  const joinBytes = parts => {
    const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const part of parts) { all.set(part, at); at += part.length; }
    return all;
  };
  const objectId = (kind, body) => sha1(joinBytes([encoder.encode(kind + " " + body.length + "\0"), body]));
  const blobId = text => objectId("blob", encoder.encode(text));
  // files: Map de ruta a blob. Cada carpeta es otro árbol.
  function treeId(files) {
    const folders = new Map(), entries = [];
    for (const [path, id] of files) {
      const cut = path.indexOf("/");
      if (cut < 0) entries.push({ name: path, key: path, mode: "100644", id });
      else {
        const name = path.slice(0, cut);
        if (!folders.has(name)) folders.set(name, new Map());
        folders.get(name).set(path.slice(cut + 1), id);
      }
    }
    for (const [name, inside] of folders) entries.push({ name, key: name + "/", mode: "40000", id: treeId(inside) });
    entries.sort((a, b) => (a.key < b.key ? -1 : 1));
    return objectId("tree", joinBytes(entries.flatMap(e => [encoder.encode(e.mode + " " + e.name + "\0"), Uint8Array.from(e.id.match(/../g), x => parseInt(x, 16))])));
  }

  // ===== Diferencias entre textos =====
  const toLines = text => text.match(/[^\n]*\n|[^\n]+$/g) || [];
  // Pares de líneas iguales, como cambios: [{ a, an, b, bn }] (desde a, an líneas pasan a ser bn desde b).
  function changesOf(a, b) {
    const n = a.length, m = b.length, best = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
    const gone = new Array(n).fill(false), added = new Array(m).fill(false);
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && a[i] === b[j]) { i++; j++; }
      else if (i < n && (j === m || best[i + 1][j] >= best[i][j + 1])) gone[i++] = true;
      else added[j++] = true;
    }
    // Como Git, cada grupo de líneas baja todo lo que puede sin cambiar el resultado.
    const slide = (lines, marks) => {
      for (let end = lines.length - 1; end >= 0; end--) {
        if (!marks[end]) continue;
        let start = end;
        while (start > 0 && marks[start - 1]) start--;
        let from = start, to = end + 1;
        while (to < lines.length && !marks[to] && lines[from] === lines[to]) { marks[from++] = false; marks[to++] = true; }
        end = start;
      }
    };
    slide(a, gone);
    slide(b, added);
    const out = [];
    for (i = 0, j = 0; i < n || j < m;) {
      if (!gone[i] && !added[j]) { i++; j++; continue; }
      const change = { a: i, an: 0, b: j, bn: 0 };
      while (i < n && gone[i]) { i++; change.an++; }
      while (j < m && added[j]) { j++; change.bn++; }
      out.push(change);
    }
    return out;
  }
  function hunksOf(before, after) {
    const a = toLines(before), b = toLines(after), out = [];
    let hunk = null;
    const range = (from, count) => (count === 1 ? String(from + 1) : (count ? from + 1 : from) + "," + count);
    const show = (sign, line) => (line.endsWith("\n") ? [sign + line.slice(0, -1)] : [sign + line, "\\ No newline at end of file"]);
    const close = () => {
      if (!hunk) return;
      const tail = Math.min(3, a.length - hunk.aEnd);
      for (let k = 0; k < tail; k++) hunk.lines.push(...show(" ", a[hunk.aEnd + k]));
      let title = "";
      for (let k = hunk.a - 1; k >= 0 && !title; k--) if (/^[A-Za-z_$]/.test(a[k])) title = " " + a[k].trimEnd().slice(0, 80);
      out.push("@@ -" + range(hunk.a, hunk.aEnd + tail - hunk.a) + " +" + range(hunk.b, hunk.bEnd + tail - hunk.b) + " @@" + title, ...hunk.lines);
      hunk = null;
    };
    for (const c of changesOf(a, b)) {
      if (hunk && c.a - hunk.aEnd > 6) close();
      if (!hunk) {
        const lead = Math.min(3, c.a);
        hunk = { a: c.a - lead, b: c.b - lead, aEnd: c.a - lead, bEnd: c.b - lead, lines: [] };
      }
      for (let k = hunk.aEnd; k < c.a; k++) hunk.lines.push(...show(" ", a[k]));
      for (let k = 0; k < c.an; k++) hunk.lines.push(...show("-", a[c.a + k]));
      for (let k = 0; k < c.bn; k++) hunk.lines.push(...show("+", b[c.b + k]));
      hunk.aEnd = c.a + c.an;
      hunk.bEnd = c.b + c.bn;
    }
    close();
    return out;
  }
  // Une dos versiones que parten de la misma. { text, conflict }
  function mergeText(base, ours, theirs, ourName, theirName) {
    const o = toLines(base), a = toLines(ours), b = toLines(theirs);
    const mine = changesOf(o, a), other = changesOf(o, b), out = [];
    let at = 0, i = 0, j = 0, conflict = false;
    const whole = lines => { const text = lines.join(""); return !text || text.endsWith("\n") ? text : text + "\n"; };
    while (i < mine.length || j < other.length) {
      const x = mine[i], y = other[j], start = Math.min(x ? x.a : Infinity, y ? y.a : Infinity);
      let end = start, k = i, l = j;
      // Dos cambios que se tocan van juntos.
      const joins = c => c && (c.a <= end);
      for (let more = true; more;) {
        more = false;
        if (joins(mine[k])) { end = Math.max(end, mine[k].a + mine[k].an); k++; more = true; }
        if (joins(other[l])) { end = Math.max(end, other[l].a + other[l].an); l++; more = true; }
      }
      out.push(...o.slice(at, start));
      const part = (changes, from, to, lines) => {
        if (from === to) return o.slice(start, end);
        const first = changes[from], last = changes[to - 1];
        return lines.slice(first.b - (first.a - start), last.b + last.bn + (end - last.a - last.an));
      };
      let left = part(mine, i, k, a), right = part(other, j, l, b);
      if (i === k) out.push(...right);
      else if (j === l || left.join("") === right.join("")) out.push(...left);
      else {
        const before = [], after = [];
        while (left.length && right.length && left[0] === right[0]) { before.push(left[0]); left = left.slice(1); right = right.slice(1); }
        while (left.length && right.length && left.at(-1) === right.at(-1)) { after.unshift(left.at(-1)); left = left.slice(0, -1); right = right.slice(0, -1); }
        conflict = true;
        out.push(...before, "<<<<<<< " + ourName + "\n", whole(left), "=======\n", whole(right), ">>>>>>> " + theirName + "\n", ...after);
      }
      at = end; i = k; j = l;
    }
    out.push(...o.slice(at));
    return { text: out.join(""), conflict };
  }

  // ===== Resúmenes =====
  const many = (n, word, end = "") => n + " " + word + (n === 1 ? "" : "s") + end;
  const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  function countChanges(before, after) {
    let plus = 0, minus = 0;
    for (const c of changesOf(toLines(before || ""), toLines(after || ""))) { plus += c.bn; minus += c.an; }
    return { plus, minus };
  }

  class Stop extends Error {} // un error que ya se mostró
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const ZONE = "-0500", START = Date.UTC(2027, 0, 4, 14, 0) / 1000; // lunes, 9 de la mañana
  function dateText(time) {
    const d = new Date((time - 5 * 3600) * 1000), two = n => String(n).padStart(2, "0");
    return DAYS[d.getUTCDay()] + " " + MONTHS[d.getUTCMonth()] + " " + d.getUTCDate() + " " + two(d.getUTCHours()) + ":" + two(d.getUTCMinutes()) + ":" + two(d.getUTCSeconds()) + " " + d.getUTCFullYear() + " " + ZONE;
  }

  // ===== Una computadora con su carpeta =====
  class Computer {
    constructor(world, user) {
      Object.assign(this, { world, user, work: new Map(), folders: new Set(), repo: null });
    }
    say(text) { this.world.out(text); }
    die(text) { this.world.out(text, "error"); throw new Stop(); }
    fatal(text) { this.die("fatal: " + text); }

    // ----- Commits -----
    commit(id) { return this.world.commits.get(id); }
    makeCommit({ files, parents, message, author, authorTime, raw }) {
      const by = author || this.user, when = authorTime ?? this.world.time;
      const text = message.replace(/\s+$/, "") + (raw ? "" : "\n");
      const id = objectId("commit", encoder.encode("tree " + treeId(files) + "\n" + parents.map(p => "parent " + p + "\n").join("")
        + "author " + by.name + " <" + by.email + "> " + when + " " + ZONE + "\ncommitter " + this.user.name + " <" + this.user.email + "> " + this.world.time + " " + ZONE + "\n\n" + text));
      if (!this.world.commits.has(id)) this.world.commits.set(id, { id, files: new Map(files), parents, message: text.trimEnd(), author: by, authorTime: when, time: this.world.time, order: this.world.commits.size });
      this.repo.known.add(id);
      return id;
    }
    store(text) { const id = blobId(text); this.world.blobs.set(id, text); return id; }
    blob(id) { return this.world.blobs.get(id); }
    get branch() { return this.repo.head.branch; }
    get headId() { return this.repo.head.branch ? this.repo.heads.get(this.repo.head.branch) : this.repo.head.id; }
    get headFiles() { return this.headId ? this.commit(this.headId).files : new Map(); }
    ancestors(id) {
      const seen = new Set(), todo = id ? [id] : [];
      while (todo.length) {
        const at = todo.pop();
        if (seen.has(at)) continue;
        seen.add(at);
        todo.push(...this.commit(at).parents);
      }
      return seen;
    }
    // El antepasado común más cercano.
    mergeBase(a, b) {
      const mine = this.ancestors(a), common = [...this.ancestors(b)].filter(id => mine.has(id));
      return common.find(id => !common.some(other => other !== id && this.ancestors(other).has(id)));
    }
    // Lo que se ve desde unos commits y no desde otros, del más nuevo al más viejo.
    list(from, without = []) {
      const hide = new Set(without.flatMap(id => [...this.ancestors(id)]));
      const queue = [...new Set(from)].filter(id => !hide.has(id)), seen = new Set(queue), out = [];
      while (queue.length) {
        let best = 0;
        for (let i = 1; i < queue.length; i++) if (this.commit(queue[i]).time > this.commit(queue[best]).time) best = i;
        const [id] = queue.splice(best, 1);
        out.push(id);
        for (const p of this.commit(id).parents) if (!seen.has(p) && !hide.has(p)) { seen.add(p); queue.push(p); }
      }
      return out;
    }
    moveHead(id, note) {
      const { repo } = this;
      repo.reflog.unshift({ id, note });
      if (repo.head.branch) repo.heads.set(repo.head.branch, id); else repo.head = { ...repo.head, id };
    }
    detachedAt() { const { id, from, name } = this.repo.head; return (id === from ? "at " : "from ") + name; }
    short(id) { return id.slice(0, 7); }
    subject(id) { return this.commit(id).message.split("\n")[0]; }
    // Un nombre cualquiera (rama, HEAD~2, código, etiqueta…) como commit, o undefined.
    find(name) {
      const { repo } = this;
      const [, root, tail] = /^(.*?)((?:~\d*|\^\d*)*)$/.exec(name);
      let id;
      const back = /^(?:HEAD)?@\{(\d+)\}$/.exec(root), kept = /^stash(?:@\{(\d+)\})?$/.exec(root);
      if (root === "HEAD" || root === "@") id = this.headId;
      else if (back) id = (repo.reflog[Number(back[1])] || {}).id;
      else if (kept && repo.stash.length) id = (repo.stash[Number(kept[1] || 0)] || {}).id;
      else if (root === "ORIG_HEAD") id = repo.origHead;
      else if (root === "MERGE_HEAD") id = repo.merging && repo.merging.id;
      else id = repo.tags.get(root) || repo.heads.get(root) || repo.remotes.get(root === "origin" ? "origin/main" : root);
      if (!id && /^[0-9a-f]{4,40}$/.test(root)) {
        const same = [...repo.known].filter(x => x.startsWith(root));
        if (same.length === 1) [id] = same;
      }
      for (const [, sign, count] of tail.matchAll(/([~^])(\d*)/g)) {
        if (!id) return undefined;
        if (sign === "^") id = count === "0" ? id : this.commit(id).parents[Number(count || 1) - 1];
        else for (let k = Number(count || 1); k > 0 && id; k--) id = this.commit(id).parents[0];
      }
      return id;
    }
    need(name, full = name) {
      const id = this.find(name);
      if (!id) this.fatal("ambiguous argument '" + full + "': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'");
      return id;
    }

    // ----- Archivos -----
    ignored(path) {
      const rules = (this.work.get(".gitignore") || "").split("\n").map(r => r.trim()).filter(r => r && r[0] !== "#");
      const parts = path.split("/");
      let hidden = false;
      for (const raw of rules) {
        const no = raw[0] === "!", folder = raw.endsWith("/"), rule = raw.replace(/^!/, "").replace(/\/$/, ""), fixed = rule.includes("/");
        const pattern = new RegExp("^" + rule.replace(/^\//, "").replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]") + "$");
        const hit = parts.some((name, i) => (!folder || i < parts.length - 1) && pattern.test(fixed ? parts.slice(0, i + 1).join("/") : name));
        if (hit) hidden = !no;
      }
      return hidden;
    }
    // Qué cambió: staged (de HEAD al índice), unstaged (del índice a la carpeta), untracked y unmerged.
    changes(head = this.headFiles) {
      const { index, conflicts } = this.repo, staged = [], unstaged = [], untracked = [];
      for (const path of [...new Set([...head.keys(), ...index.keys()])].sort(byName)) {
        if (conflicts.has(path)) continue;
        const a = head.get(path), b = index.get(path);
        if (a !== b) staged.push({ path, kind: !a ? "new file" : !b ? "deleted" : "modified", before: a, after: b });
      }
      // Un archivo borrado y otro nuevo con el mismo contenido: cambió de nombre.
      for (const item of staged.filter(s => s.kind === "new file")) {
        const old = staged.find(s => s.kind === "deleted" && s.before === item.after);
        if (old) { Object.assign(item, { kind: "renamed", from: old.path, before: old.before }); staged.splice(staged.indexOf(old), 1); }
      }
      for (const [path, id] of [...index].sort((a, b) => byName(a[0], b[0]))) {
        if (conflicts.has(path)) continue;
        if (!this.work.has(path)) unstaged.push({ path, kind: "deleted", before: id });
        else if (blobId(this.work.get(path)) !== id) unstaged.push({ path, kind: "modified", before: id, after: this.store(this.work.get(path)) });
      }
      for (const path of [...this.work.keys()].sort(byName)) if (!index.has(path) && !conflicts.has(path) && !this.ignored(path)) untracked.push(path);
      return { staged, unstaged, untracked, unmerged: [...conflicts.keys()].sort(byName) };
    }
    // Una carpeta sin nada seguido por Git se muestra una sola vez.
    foldUntracked(paths) {
      const tracked = [...this.repo.index.keys()], out = new Set();
      for (const path of paths) {
        const parts = path.split("/");
        let shown = path;
        for (let i = 1; i < parts.length; i++) {
          const folder = parts.slice(0, i).join("/") + "/";
          if (!tracked.some(t => t.startsWith(folder))) { shown = folder; break; }
        }
        out.add(shown);
      }
      return [...out];
    }
    // Los archivos de una lista que coinciden con una ruta (archivo, carpeta o ".").
    match(spec, paths) {
      const clean = spec.replace(/^\.\//, "").replace(/\/$/, "");
      if (clean === "." || clean === "") return [...paths];
      const glob = /[*?]/.test(clean) && new RegExp("^" + clean.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$");
      return [...paths].filter(p => p === clean || p.startsWith(clean + "/") || (glob && glob.test(p)));
    }
    // Pasa la carpeta y el índice de un conjunto de archivos a otro. Se detiene si se perdería algo.
    checkout(files, verb = "checkout", after = "") {
      const { index } = this.repo, head = this.headFiles, dirty = [], lost = [];
      for (const path of new Set([...head.keys(), ...files.keys(), ...index.keys()])) {
        const from = head.get(path), to = files.get(path);
        if (from === to) continue;
        const here = this.work.has(path) ? blobId(this.work.get(path)) : undefined, staged = index.get(path);
        if (to && !staged && here && !this.ignored(path)) lost.push(path);
        else if (staged !== to && (staged !== from || (here && here !== staged))) dirty.push(path);
      }
      const list = paths => paths.sort(byName).map(p => "\t" + p + "\n").join("");
      const before = verb === "merge" ? "merge" : "switch branches";
      let text = "";
      if (dirty.length) text += "error: Your local changes to the following files would be overwritten by " + verb + ":\n" + list(dirty) + "Please commit your changes or stash them before you " + before + ".";
      if (lost.length) text += (text && "\n") + "error: The following untracked working tree files would be overwritten by " + verb + ":\n" + list(lost) + "Please move or remove them before you " + before + ".";
      if (text) this.die(text + "\nAborting" + after);
      const next = new Map(index);
      for (const path of new Set([...head.keys(), ...files.keys()])) {
        const to = files.get(path);
        if (head.get(path) === to || index.get(path) === to) continue;
        if (to) { next.set(path, to); this.work.set(path, this.blob(to)); } else { next.delete(path); this.work.delete(path); }
      }
      this.repo.index = next;
    }
    // Sin preguntar: la carpeta queda igual que esos archivos.
    force(files) {
      for (const path of new Set([...this.repo.index.keys(), ...this.repo.conflicts.keys(), ...this.headFiles.keys()])) if (!files.has(path)) this.work.delete(path);
      for (const [path, id] of files) this.work.set(path, this.blob(id));
      this.repo.index = new Map(files);
      this.repo.conflicts.clear();
    }
    writeTree(files) { return treeId(files); }

    // ----- Textos -----
    fileStat(before, after) {
      const rows = [], notes = [];
      let plus = 0, minus = 0, count = 0;
      const items = this.compare(before, after);
      for (const item of items) {
        const n = countChanges(this.blob(item.before), this.blob(item.after));
        plus += n.plus; minus += n.minus; count++;
        rows.push({ name: item.kind === "renamed" ? item.from + " => " + item.path : item.path, ...n });
        if (item.kind === "new file") notes.push(" create mode 100644 " + item.path);
        if (item.kind === "deleted") notes.push(" delete mode 100644 " + item.path);
        if (item.kind === "renamed") notes.push(" rename " + item.from + " => " + item.path + " (100%)");
      }
      const total = " " + many(count, "file") + " changed" + (plus || (!minus && count) ? ", " + many(plus, "insertion", "(+)") : "") + (minus || (!plus && count) ? ", " + many(minus, "deletion", "(-)") : "");
      const wide = Math.max(0, ...rows.map(r => r.name.length)), digits = String(Math.max(0, ...rows.map(r => r.plus + r.minus))).length;
      const most = Math.max(1, ...rows.map(r => r.plus + r.minus)), room = Math.max(10, 80 - wide - digits - 6);
      const bar = r => {
        if (most <= room) return "+".repeat(r.plus) + "-".repeat(r.minus);
        const scale = n => (n ? 1 + Math.floor(n * (room - 1) / most) : 0);
        return "+".repeat(scale(r.plus)) + "-".repeat(scale(r.minus));
      };
      return { count, total, notes, table: rows.map(r => (" " + r.name.padEnd(wide) + " | " + String(r.plus + r.minus).padStart(digits) + " " + bar(r)).trimEnd()) };
    }
    compare(before, after) {
      const out = [];
      for (const path of [...new Set([...before.keys(), ...after.keys()])].sort(byName)) {
        const a = before.get(path), b = after.get(path);
        if (a !== b) out.push({ path, before: a, after: b, kind: !a ? "new file" : !b ? "deleted" : "modified" });
      }
      for (const item of out.filter(s => s.kind === "new file")) {
        const old = out.find(s => s.kind === "deleted" && s.before === item.after);
        if (old) { Object.assign(item, { kind: "renamed", from: old.path, before: old.before }); out.splice(out.indexOf(old), 1); }
      }
      return out;
    }
    diffText(items) {
      return items.flatMap(({ path, from, before, after, kind }) => {
        const old = from || path, zero = "0000000", a = before ? this.short(before) : zero, b = after ? this.short(after) : zero;
        const head = ["diff --git a/" + old + " b/" + path];
        if (kind === "renamed") return [...head, "similarity index 100%", "rename from " + old, "rename to " + path];
        if (kind === "new file") head.push("new file mode 100644");
        if (kind === "deleted") head.push("deleted file mode 100644");
        head.push("index " + a + ".." + b + (kind === "modified" ? " 100644" : ""));
        const lines = hunksOf(before ? this.blob(before) : "", after ? this.blob(after) : "");
        return lines.length ? [...head, "--- " + (before ? "a/" + old : "/dev/null"), "+++ " + (after ? "b/" + path : "/dev/null"), ...lines] : head;
      });
    }
    labels(id) {
      const { repo } = this, out = [];
      if (this.headId === id) out.push(repo.head.branch ? "HEAD -> " + repo.head.branch : "HEAD");
      const back = refs => [...refs].filter(([, at]) => at === id).map(([name]) => name).sort(byName).reverse(); // como los da Git
      out.push(...back(repo.tags).map(name => "tag: " + name));
      if (repo.stash.length && repo.stash[0].id === id) out.push("refs/stash");
      for (const name of back(repo.remotes)) out.push(name, ...(name === "origin/main" && repo.remoteHead ? ["origin/HEAD"] : []));
      out.push(...back(repo.heads).filter(name => name !== repo.head.branch));
      return out.length ? " (" + out.join(", ") + ")" : "";
    }
    logEntry(id) {
      const c = this.commit(id);
      return ["commit " + id + this.labels(id), ...(c.parents.length > 1 ? ["Merge: " + c.parents.map(p => this.short(p)).join(" ")] : []),
        "Author: " + c.author.name + " <" + c.author.email + ">", "Date:   " + dateText(c.authorTime), "", ...c.message.split("\n").map(l => "    " + l)];
    }
    tracking() {
      const { repo } = this, up = repo.upstream.get(repo.head.branch), at = up && repo.remotes.get(up);
      if (!at || !this.headId) return null;
      return { up, at, ahead: this.list([this.headId], [at]).length, behind: this.list([at], [this.headId]).length };
    }
    trackingText() {
      const t = this.tracking();
      if (!t) return [];
      const { up, ahead, behind } = t;
      if (!ahead && !behind) return ["Your branch is up to date with '" + up + "'."];
      if (!behind) return ["Your branch is ahead of '" + up + "' by " + many(ahead, "commit") + ".", "  (use \"git push\" to publish your local commits)"];
      if (!ahead) return ["Your branch is behind '" + up + "' by " + many(behind, "commit") + ", and can be fast-forwarded.", "  (use \"git pull\" to update your local branch)"];
      return ["Your branch and '" + up + "' have diverged,", "and have " + ahead + " and " + behind + " different commits each, respectively.", "  (use \"git pull\" if you want to integrate the remote branch with yours)"];
    }

    // ----- Unir cambios -----
    // Aplica a la carpeta la diferencia de base a theirs. Devuelve los conflictos.
    apply(base, theirs, theirName, verb, after) {
      const ours = this.headFiles, result = new Map(ours), conflicts = new Map(), text = new Map(), notes = [];
      for (const path of [...new Set([...base.keys(), ...ours.keys(), ...theirs.keys()])].sort(byName)) {
        const o = base.get(path), a = ours.get(path), b = theirs.get(path);
        if (a === b || o === b) continue;
        if (o === a) { if (b) result.set(path, b); else result.delete(path); continue; }
        if (!a || !b) {
          conflicts.set(path, { base: o, ours: a, theirs: b, kind: a ? "deleted by them" : "deleted by us" });
          const [gone, kept] = a ? [theirName, "HEAD"] : ["HEAD", theirName];
          notes.push("CONFLICT (modify/delete): " + path + " deleted in " + gone + " and modified in " + kept + ".  Version " + kept + " of " + path + " left in tree.");
          text.set(path, this.blob(a || b));
          continue;
        }
        const merged = mergeText(o ? this.blob(o) : "", this.blob(a), this.blob(b), "HEAD", theirName);
        notes.push("Auto-merging " + path);
        if (merged.conflict) {
          conflicts.set(path, { base: o, ours: a, theirs: b, kind: o ? "both modified" : "both added" });
          notes.push("CONFLICT (" + (o ? "content" : "add/add") + "): Merge conflict in " + path);
          text.set(path, merged.text);
        } else result.set(path, this.store(merged.text));
      }
      this.checkout(result, verb, after);
      for (const [path, value] of text) { this.work.set(path, value); this.repo.index.delete(path); }
      this.repo.conflicts = conflicts;
      for (const line of notes) this.say(line);
      return conflicts.size > 0;
    }
    into() { return /^(?:main|master)$/.test(this.branch) ? "" : " into " + (this.branch || "HEAD"); }
    needFree() {
      const { merging } = this.repo;
      if (merging && merging.kind !== "revert") this.fatal("You have not concluded your " + merging.kind + " (" + merging.kind.toUpperCase().replace("-", "_") + "_HEAD exists).\nPlease, commit your changes before you merge.");
    }
    needRepo() { if (!this.repo) this.fatal("not a git repository (or any of the parent directories): .git"); }
    record(id, before, { title = "", showDate = false } = {}) {
      const c = this.commit(id), stat = this.fileStat(before, c.files);
      this.say("[" + (this.branch || "detached HEAD") + title + " " + this.short(id) + "] " + this.subject(id));
      if (showDate) this.say(" Date: " + dateText(c.authorTime));
      if (stat.count) this.say([stat.total, ...stat.notes].join("\n"));
    }
  }

  // ===== Los comandos de git =====
  // Separa opciones y lo demás. known: opción → true si lleva un valor.
  function options(pc, args, known, command) {
    const opts = {}, rest = [];
    let paths = null;
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (paths) { paths.push(arg); continue; }
      if (arg === "--") { paths = []; continue; }
      if (!/^-./.test(arg)) { rest.push(arg); continue; }
      const [, name, value] = /^([^=]+)(?:=([^]*))?$/.exec(arg);
      const letters = /^-[a-zA-Z]{2,}$/.test(name) && !(name in known) ? [...name.slice(1)].map(c => "-" + c) : [name];
      for (const [k, one] of letters.entries()) {
        if (!(one in known)) pc.unknown("git " + command + " " + one);
        if (known[one] !== true) { opts[known[one] || one.replace(/^-+/, "")] = value ?? true; continue; }
        const next = value ?? args[++i];
        if (next === undefined) pc.die(one.startsWith("--") ? "error: option `" + one.slice(2) + "' requires a value" : "error: switch `" + one.slice(1) + "' requires a value");
        const key = one.replace(/^-+/, "");
        opts[key] = opts[key] && key === "m" ? opts[key] + "\n\n" + next : next;
        if (k < letters.length - 1) break;
      }
    }
    return { opts, rest, paths };
  }
  Computer.prototype.unknown = function (what) {
    this.world.note("«" + what + "» existe o puede existir en Git, pero esta terminal de práctica no lo tiene.");
    this.die("«" + what + "» no está en esta práctica");
  };

  const EMPTY_PICK = "The previous cherry-pick is now empty, possibly due to conflict resolution.\nIf you wish to commit it anyway, use:\n\n    git commit --allow-empty\n\nOtherwise, please use 'git cherry-pick --skip'";
  const GIT = {
    init(pc) {
      if (pc.repo) return pc.say("Reinitialized existing Git repository in /proyecto/.git/");
      pc.repo = { head: { branch: "main" }, heads: new Map(), remotes: new Map(), tags: new Map(), upstream: new Map(), index: new Map(), conflicts: new Map(), known: new Set(), stash: [], reflog: [], config: new Map(), merging: null, previous: null };
      pc.say("Initialized empty Git repository in /proyecto/.git/");
    },
    config(pc, args) {
      const { opts, rest } = options(pc, args, { "--global": "global", "--local": "local", "--get": "get", "--list": "list", "-l": "list" }, "config");
      const all = pc.config ??= new Map([["user.name", pc.user.name], ["user.email", pc.user.email], ["init.defaultbranch", "main"]]);
      if (opts.list) return pc.say([...all].map(([k, v]) => k + "=" + v).join("\n"));
      const key = (rest[0] || "").toLowerCase();
      if (rest.length === 1) return all.has(key) ? pc.say(all.get(key)) : pc.failed = true;
      if (rest.length !== 2) pc.unknown("git config " + args.join(" "));
      all.set(key, rest[1]);
      if (key === "user.name") pc.user = { ...pc.user, name: rest[1] };
      if (key === "user.email") pc.user = { ...pc.user, email: rest[1] };
    },
    status(pc, args) {
      const { opts } = options(pc, args, { "-s": "short", "--short": "short", "--porcelain": "short", "-b": "branch" }, "status");
      const { staged, unstaged, untracked, unmerged } = pc.changes(), { repo } = pc, loose = pc.foldUntracked(untracked);
      if (opts.short) {
        const LETTER = { "new file": "A", modified: "M", deleted: "D", renamed: "R" }, rows = new Map();
        const UNMERGED = { "both modified": "UU", "both added": "AA", "deleted by us": "DU", "deleted by them": "UD" };
        for (const s of staged) rows.set(s.path, [LETTER[s.kind], " ", s.from]);
        for (const s of unstaged) rows.set(s.path, [(rows.get(s.path) || [" "])[0], LETTER[s.kind], (rows.get(s.path) || [])[2]]);
        for (const path of unmerged) rows.set(path, [...UNMERGED[repo.conflicts.get(path).kind]]);
        for (const [path, [a, b, from]] of [...rows].sort((x, y) => byName(x[0], y[0]))) pc.say(a + b + " " + (from ? from + " -> " : "") + path);
        for (const path of loose) pc.say("?? " + path);
        return;
      }
      const out = [];
      const { rebase } = repo;
      if (rebase) {
        const done = rebase.done.map(id => "   pick " + pc.short(id) + " " + pc.subject(id)), next = rebase.todo.map(id => "   pick " + pc.short(id) + " " + pc.subject(id));
        out.push("interactive rebase in progress; onto " + pc.short(rebase.onto));
        out.push(done.length === 1 ? "Last command done (1 command done):" : "Last commands done (" + done.length + " commands done):", ...done.slice(-2));
        if (done.length > 2) out.push("  (see more in file .git/rebase-merge/done)");
        if (next.length) out.push(next.length === 1 ? "Next command to do (1 remaining command):" : "Next commands to do (" + next.length + " remaining commands):", ...next.slice(0, 2), "  (use \"git rebase --edit-todo\" to view and edit)");
        else out.push("No commands remaining.");
        out.push("You are currently rebasing branch '" + rebase.branch + "' on '" + pc.short(rebase.onto) + "'.");
        if (unmerged.length) out.push("  (fix conflicts and then run \"git rebase --continue\")", "  (use \"git rebase --skip\" to skip this patch)", "  (use \"git rebase --abort\" to check out the original branch)");
        else out.push("  (all conflicts fixed: run \"git rebase --continue\")");
        out.push("");
      } else {
        out.push(repo.head.branch ? "On branch " + repo.head.branch : "HEAD detached " + pc.detachedAt());
        const t = repo.head.branch ? pc.trackingText() : [];
        if (t.length) out.push(...t, "");
      }
      if (!pc.headId) out.push(...(out.at(-1) === "" ? [] : [""]), pc.committing ? "Initial commit" : "No commits yet", "");
      if (repo.merging) {
        const { kind, id } = repo.merging;
        if (kind === "merge") out.push(...(unmerged.length ? ["You have unmerged paths.", "  (fix conflicts and run \"git commit\")", "  (use \"git merge --abort\" to abort the merge)"] : ["All conflicts fixed but you are still merging.", "  (use \"git commit\" to conclude merge)"]), "");
        else out.push("You are currently " + (kind === "revert" ? "reverting" : "cherry-picking") + " commit " + pc.short(id) + ".", unmerged.length ? "  (fix conflicts and run \"git " + kind + " --continue\")" : "  (all conflicts fixed: run \"git " + kind + " --continue\")", "  (use \"git " + kind + " --skip\" to skip this patch)", "  (use \"git " + kind + " --abort\" to cancel the " + kind + " operation)", "");
      }
      const whence = repo.merging && repo.merging.kind !== "revert";
      const row = s => "\t" + (s.kind + ":").padEnd(12) + (s.from ? s.from + " -> " : "") + s.path;
      if (staged.length) out.push("Changes to be committed:", ...(whence ? [] : [pc.headId ? "  (use \"git restore --staged <file>...\" to unstage)" : "  (use \"git rm --cached <file>...\" to unstage)"]), ...staged.map(row), "");
      if (unmerged.length) {
        const kinds = unmerged.map(p => repo.conflicts.get(p).kind), gone = kinds.some(k => k.startsWith("deleted"));
        out.push("Unmerged paths:", ...(whence ? [] : ["  (use \"git restore --staged <file>...\" to unstage)"]), gone ? "  (use \"git add/rm <file>...\" as appropriate to mark resolution)" : "  (use \"git add <file>...\" to mark resolution)",
          ...unmerged.map(p => "\t" + (repo.conflicts.get(p).kind + ":").padEnd(17) + p), "");
      }
      if (unstaged.length) out.push("Changes not staged for commit:", "  (use \"git add" + (unstaged.some(s => s.kind === "deleted") ? "/rm" : "") + " <file>...\" to update what will be committed)", "  (use \"git restore <file>...\" to discard changes in working directory)", ...unstaged.map(row), "");
      if (loose.length) out.push("Untracked files:", "  (use \"git add <file>...\" to include in what will be committed)", ...loose.map(p => "\t" + p), "");
      if (!staged.length) {
        if (unstaged.length || unmerged.length) out.push("no changes added to commit (use \"git add\" and/or \"git commit -a\")");
        else if (loose.length) out.push("nothing added to commit but untracked files present (use \"git add\" to track)");
        else if (!pc.headId) out.push("nothing to commit (create/copy files and use \"git add\" to track)");
        else if (!repo.merging && !rebase) out.push("nothing to commit, working tree clean");
        else if (rebase || repo.merging.kind !== "merge") out.push("nothing to commit, working tree clean");
      }
      pc.say(out.join("\n"));
    },
    add(pc, args) {
      const { opts, rest, paths } = options(pc, args, { "-A": "all", "--all": "all", "-u": "update", "--update": "update", "-f": "force", "--force": "force" }, "add");
      const { repo } = pc, specs = [...rest, ...(paths || [])];
      if (!specs.length && (opts.all || opts.update)) specs.push(".");
      if (!specs.length) return pc.say("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?\nhint: Turn this message off by running\nhint: \"git config advice.addEmptyPathspec false\"");
      const tracked = new Set([...repo.index.keys(), ...repo.conflicts.keys()]), chosen = new Set(), skipped = [];
      for (const spec of specs) {
        const found = pc.match(spec, new Set([...tracked, ...(opts.update ? [] : pc.work.keys())]));
        const direct = found.filter(p => !tracked.has(p) && pc.ignored(p));
        const useful = opts.force ? found : found.filter(p => !direct.includes(p));
        if (!found.length && !/^(\.|\.\/)$/.test(spec)) pc.fatal("pathspec '" + spec + "' did not match any files");
        if (!useful.length && direct.length && spec !== ".") skipped.push(spec);
        useful.forEach(p => chosen.add(p));
      }
      for (const path of chosen) {
        repo.conflicts.delete(path);
        if (pc.work.has(path)) repo.index.set(path, pc.store(pc.work.get(path))); else repo.index.delete(path);
      }
      if (skipped.length) pc.die("The following paths are ignored by one of your .gitignore files:\n" + skipped.join("\n") + "\nhint: Use -f if you really want to add them.\nhint: Turn this message off by running\nhint: \"git config advice.addIgnoredFile false\"");
    },
    commit(pc, args) {
      const { opts, rest, paths } = options(pc, args, { "-m": true, "--message": true, "-a": "all", "--all": "all", "--amend": "amend", "--no-edit": "same", "--allow-empty": "empty" }, "commit");
      const { repo } = pc, message = opts.m ?? opts.message;
      if (rest.length || paths) {
        const bad = [...rest, ...(paths || [])].find(p => !pc.match(p, repo.index.keys()).length);
        if (bad) {
          if (message !== undefined) pc.world.note("El mensaje va entre comillas: git commit -m \"dos palabras\".");
          pc.die("error: pathspec '" + bad + "' did not match any file(s) known to git");
        }
        pc.unknown("git commit con nombres de archivos");
      }
      if (opts.all && repo.index.size + repo.conflicts.size) GIT.add(pc, ["-u"]);
      if (repo.conflicts.size) {
        for (const path of [...repo.conflicts.keys()].sort(byName)) pc.say("U\t" + path);
        pc.die("error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
      }
      const old = opts.amend && pc.headId && pc.commit(pc.headId);
      if (opts.amend && repo.merging && repo.merging.kind !== "revert") pc.fatal("You are in the middle of a " + repo.merging.kind + " -- cannot amend.");
      if (opts.amend && !old) pc.fatal("You have nothing to amend.");
      const before = old ? (old.parents[0] ? pc.commit(old.parents[0]).files : new Map()) : pc.headFiles;
      const parents = old ? old.parents : [...(pc.headId ? [pc.headId] : []), ...(repo.merging && repo.merging.kind === "merge" ? [repo.merging.id] : [])];
      if (treeId(repo.index) === treeId(before) && parents.length < 2 && !opts.empty && !old) {
        pc.committing = true;
        try { GIT.status(pc, []); } finally { pc.committing = false; }
        if (repo.merging && repo.merging.kind === "cherry-pick") pc.world.out(EMPTY_PICK, "error");
        pc.failed = true;
        return;
      }
      if (old && parents.length < 2 && !opts.empty && treeId(repo.index) === treeId(before)) pc.die("On branch " + pc.branch + "\nNo changes\nYou asked to amend the most recent commit, but doing so would make\nit empty. You can repeat your command with --allow-empty, or you can\nremove the commit entirely with \"git reset HEAD^\".");
      const text = message ?? (old ? old.message : repo.merging && repo.merging.message);
      if (text === undefined || text === null || !text.trim()) {
        pc.world.note("Sin -m, Git abre un editor para que escribas el mensaje. Aquí no hay editor: usa git commit -m \"tu mensaje\".");
        pc.die("Aborting commit due to empty commit message.");
      }
      const first = !pc.headId, how = first ? " (initial)" : old ? " (amend)" : repo.merging && repo.merging.kind === "merge" ? " (merge)" : "";
      const id = pc.makeCommit({ files: repo.index, parents, message: text, ...(old && { author: old.author, authorTime: old.authorTime }), ...(repo.merging && repo.merging.kind === "cherry-pick" && { author: pc.commit(repo.merging.id).author, authorTime: pc.commit(repo.merging.id).authorTime }) });
      const merged = parents.length > 1, picked = repo.merging && repo.merging.kind === "cherry-pick";
      pc.moveHead(id, "commit" + how + ": " + pc.subject(id));
      repo.merging = null;
      if (merged) return pc.say("[" + (pc.branch || "detached HEAD") + " " + pc.short(id) + "] " + pc.subject(id) + (old ? "\n Date: " + dateText(pc.commit(id).authorTime) : ""));
      pc.record(id, before, { title: first ? " (root-commit)" : "", showDate: !!old || picked });
    },
    log(pc, args) {
      const count = args.map(a => /^-(\d+)$/.exec(a)).find(Boolean);
      const { opts, rest, paths } = options(pc, args.filter(a => !/^-\d+$/.test(a)), { "--oneline": "oneline", "-n": true, "--all": "all", "--decorate": "decorate", "--graph": "graph", "--reverse": "reverse", "--stat": "stat", "-p": "patch" }, "log");
      if (opts.graph) pc.world.note("El dibujo de --graph lo tienes en «Historial», debajo de la terminal.");
      const { repo } = pc, from = [], without = [], files = [...(paths || [])];
      if (!pc.headId && !rest.length) pc.fatal("your current branch '" + pc.branch + "' does not have any commits yet");
      for (const name of rest) {
        const range = /^(.*?)\.\.(.*)$/.exec(name);
        if (range) { without.push(pc.need(range[1] || "HEAD", name)); from.push(pc.need(range[2] || "HEAD", name)); }
        else if (!pc.find(name) && (repo.index.has(name) || pc.work.has(name))) files.push(name);
        else from.push(pc.need(name));
      }
      if (opts.all) from.push(...repo.heads.values(), ...repo.remotes.values(), ...repo.tags.values(), ...(pc.headId ? [pc.headId] : []), ...repo.stash.slice(0, 1).map(x => x.id));
      if (!from.length) from.push(pc.headId);
      let ids = pc.list(from, without);
      const parentFiles = c => (c.parents[0] ? pc.commit(c.parents[0]).files : new Map());
      if (files.length) ids = ids.filter(id => {
        const c = pc.commit(id);
        const touched = pc.compare(parentFiles(c), c.files).flatMap(s => [s.path, s.from || s.path]);
        return c.parents.length < 2 && files.some(f => pc.match(f, touched).length);
      });
      const limit = count ? Number(count[1]) : opts.n ? Number(opts.n) : Infinity;
      ids = ids.slice(0, limit);
      if (opts.reverse) ids.reverse();
      const extra = c => (c.parents.length > 1 ? [] : opts.stat ? (s => [...s.table, s.total])(pc.fileStat(parentFiles(c), c.files)) : opts.patch ? pc.diffText(pc.compare(parentFiles(c), c.files)) : []);
      const out = [];
      for (const [i, id] of ids.entries()) {
        const more = extra(pc.commit(id));
        if (opts.oneline) out.push(pc.short(id) + pc.labels(id) + " " + pc.subject(id), ...more);
        else out.push(...(i ? [""] : []), ...pc.logEntry(id), ...(more.length ? ["", ...more] : []));
      }
      if (out.length) pc.say(out.join("\n"));
    },
    show(pc, args) {
      const { opts, rest } = options(pc, args, { "--stat": "stat", "--oneline": "oneline" }, "show");
      const file = /^([^:]*):(.+)$/.exec(rest[0] || "");
      if (file) {
        const files = pc.commit(pc.need(file[1] || "HEAD")).files;
        if (!files.has(file[2])) pc.fatal("path '" + file[2] + "' " + (pc.work.has(file[2]) ? "exists on disk, but not in '" : "does not exist in '") + (file[1] || "HEAD") + "'");
        return pc.say(pc.blob(files.get(file[2])).replace(/\n$/, ""));
      }
      const id = pc.need(rest[0] || "HEAD"), c = pc.commit(id), before = c.parents[0] ? pc.commit(c.parents[0]).files : new Map();
      const head = opts.oneline ? [pc.short(id) + pc.labels(id) + " " + pc.subject(id)] : pc.logEntry(id);
      if (c.parents.length > 1 && !opts.stat) return pc.say(head.join("\n"));
      const stat = pc.fileStat(before, c.files);
      pc.say([...head, ...(opts.oneline ? [] : [""]), ...(opts.stat ? [...stat.table, stat.total] : pc.diffText(pc.compare(before, c.files)))].join("\n"));
    },
    diff(pc, args) {
      const { opts, rest, paths } = options(pc, args, { "--staged": "staged", "--cached": "staged", "--stat": "stat", "--name-only": "names" }, "diff");
      const { repo } = pc, files = [...(paths || [])], revs = [];
      for (const name of rest) {
        const three = /^(.*?)\.\.\.(.*)$/.exec(name), range = /^(.*?)\.\.(.*)$/.exec(name);
        if (three) { const to = pc.need(three[2] || "HEAD", name); revs.push(pc.mergeBase(pc.need(three[1] || "HEAD", name), to), to); }
        else if (range) revs.push(pc.need(range[1] || "HEAD", name), pc.need(range[2] || "HEAD", name));
        else if (pc.find(name)) revs.push(pc.find(name));
        else if (repo.index.has(name) || pc.work.has(name) || pc.match(name, repo.index.keys()).length) files.push(name);
        else pc.need(name);
      }
      const here = () => {
        const now = new Map();
        for (const path of repo.index.keys()) if (pc.work.has(path)) now.set(path, pc.store(pc.work.get(path)));
        return now;
      };
      let before, after;
      if (revs.length > 1) [before, after] = revs.map(id => pc.commit(id).files);
      else if (opts.staged) [before, after] = [revs[0] ? pc.commit(revs[0]).files : pc.headFiles, repo.index];
      else if (revs.length) [before, after] = [pc.commit(revs[0]).files, here()];
      else [before, after] = [repo.index, here()];
      if (repo.conflicts.size && revs.length < 1 && !opts.staged) pc.world.note("En un conflicto, Git muestra aquí las dos versiones a la vez. Mira el archivo con cat.");
      let items = pc.compare(before, after);
      if (files.length) items = items.filter(s => files.some(f => pc.match(f, [s.path]).length));
      if (!items.length) return;
      if (opts.names) return pc.say(items.map(s => s.path).join("\n"));
      if (opts.stat) {
        const only = map => new Map([...map].filter(([p]) => items.some(s => s.path === p || s.from === p))), s = pc.fileStat(only(before), only(after));
        return pc.say([...s.table, s.total].join("\n"));
      }
      pc.say(pc.diffText(items).join("\n"));
    },
    branch(pc, args) {
      const { opts, rest } = options(pc, args, { "-d": "remove", "--delete": "remove", "-D": "force", "-m": "rename", "-M": "rename", "-a": "all", "--all": "all", "-r": "remote", "--list": "list", "-v": "verbose", "--show-current": "current", "--merged": "merged", "--no-merged": "unmerged", "-f": "move", "--force": "move", "-u": true, "--set-upstream-to": true }, "branch");
      const { repo } = pc, up = opts.u || opts["set-upstream-to"];
      if (opts.current) return pc.branch && pc.say(pc.branch);
      if (up) {
        if (!repo.remotes.has(up)) pc.fatal("the requested upstream branch '" + up + "' does not exist");
        repo.upstream.set(rest[0] || pc.branch, up);
        return pc.say("branch '" + (rest[0] || pc.branch) + "' set up to track '" + up + "'.");
      }
      if (opts.remove || opts.force) {
        if (!rest.length) pc.fatal("branch name required");
        let bad = false;
        for (const name of rest) {
          const id = repo.heads.get(name), track = repo.remotes.get(repo.upstream.get(name));
          const fail = text => { pc.world.out(text, "error"); bad = true; };
          if (!id) { fail("error: branch '" + name + "' not found"); continue; }
          if (name === pc.branch) { fail("error: cannot delete branch '" + name + "' used by worktree at '/proyecto'"); continue; }
          if (opts.remove && !pc.ancestors(track || pc.headId).has(id)) { fail("error: the branch '" + name + "' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D " + name + "'"); continue; }
          if (opts.remove && track && !pc.ancestors(pc.headId).has(id)) pc.say("warning: deleting branch '" + name + "' that has been merged to\n         '" + "refs/remotes/" + repo.upstream.get(name) + "', but not yet merged to HEAD.");
          repo.heads.delete(name);
          repo.upstream.delete(name);
          pc.say("Deleted branch " + name + " (was " + pc.short(id) + ").");
        }
        if (bad) throw new Stop();
        return;
      }
      if (opts.rename) {
        const [from, to] = rest.length > 1 ? rest : [pc.branch, rest[0]];
        if (repo.heads.has(to)) pc.fatal("a branch named '" + to + "' already exists");
        if (repo.heads.has(from)) { repo.heads.set(to, repo.heads.get(from)); repo.heads.delete(from); }
        if (repo.upstream.has(from)) { repo.upstream.set(to, repo.upstream.get(from)); repo.upstream.delete(from); }
        if (pc.branch === from) repo.head = { branch: to };
        return;
      }
      if (opts.move && repo.heads.has(rest[0])) {
        const id = rest[1] ? pc.find(rest[1]) : pc.headId;
        if (rest[0] === pc.branch) pc.fatal("cannot force update the branch '" + rest[0] + "' used by worktree at '/proyecto'");
        if (!id) pc.fatal("not a valid object name: '" + rest[1] + "'");
        return void repo.heads.set(rest[0], id);
      }
      if (rest.length && !opts.list && !opts.merged && !opts.unmerged) return pc.newBranch(rest[0], rest[1]);
      const at = rest.length ? pc.need(rest[0]) : pc.headId, alone = pc.branch ? "" : "(HEAD detached " + pc.detachedAt() + ")", wide = Math.max(alone.length, ...[...repo.heads.keys()].map(n => n.length));
      const local = opts.remote ? [] : [...repo.heads].filter(([, id]) => (!opts.merged || pc.ancestors(at).has(id)) && (!opts.unmerged || !pc.ancestors(at).has(id))).sort((a, b) => byName(a[0], b[0]));
      const out = [];
      const apart = (name, id) => {
        const up = repo.remotes.get(repo.upstream.get(name));
        if (!up || up === id) return "";
        const ahead = pc.list([id], [up]).length, behind = pc.list([up], [id]).length;
        return "[" + [ahead && "ahead " + ahead, behind && "behind " + behind].filter(Boolean).join(", ") + "] ";
      };
      if (!pc.branch && !opts.remote) out.push("* " + alone + (opts.verbose ? " ".repeat(Math.max(0, wide - alone.length)) + " " + pc.short(repo.head.id) + " " + pc.subject(repo.head.id) : ""));
      for (const [name, id] of local) out.push((name === pc.branch ? "* " : "  ") + (opts.verbose ? name.padEnd(wide) + " " + pc.short(id) + " " + apart(name, id) + pc.subject(id) : name));
      if (opts.all || opts.remote) {
        const lead = opts.all ? "  remotes/" : "  ";
        if (repo.remoteHead) out.push(lead + "origin/HEAD -> origin/main");
        for (const name of [...repo.remotes.keys()].sort(byName)) out.push(lead + name);
      }
      if (out.length) pc.say(out.join("\n"));
    },
    switch(pc, args) {
      const { opts, rest } = options(pc, args, { "-c": true, "--create": true, "-C": true, "--detach": "detach", "-d": "detach", "-f": "force" }, "switch");
      const name = opts.c || opts.create;
      if (name) { pc.newBranch(name, rest[0], true); return pc.go(name, true); }
      if (!rest.length) pc.fatal("missing branch or commit argument");
      if (opts.detach) return pc.detach(pc.need(rest[0]), rest[0], true);
      pc.go(rest[0]);
    },
    checkout(pc, args) {
      const { opts, rest, paths } = options(pc, args, { "-b": true, "--ours": "ours", "--theirs": "theirs" }, "checkout");
      const { repo } = pc;
      if (opts.b) { pc.newBranch(opts.b, rest[0], true); return pc.go(opts.b, true); }
      if (opts.ours || opts.theirs) {
        const side = opts.ours ? "ours" : "theirs", files = [...rest, ...(paths || [])];
        for (const f of files) {
          const c = repo.conflicts.get(f);
          if (!c) pc.die("error: pathspec '" + f + "' did not match any file(s) known to git");
          pc.work.set(f, pc.blob(c[side]));
        }
        return pc.say("Updated " + many(files.length, "path") + " from the index");
      }
      if (paths) return GIT.restore(pc, [...(rest[0] ? ["--source=" + rest[0], "--staged", "--worktree"] : []), "--", ...paths], true);
      const [name] = rest;
      if (!name) return;
      if (name === "-" || repo.heads.has(name) || (!pc.find(name) && repo.remotes.has("origin/" + name))) return pc.go(name);
      if (pc.find(name)) return pc.detach(pc.find(name), name);
      if (repo.index.has(name)) { GIT.restore(pc, [name]); return pc.say("Updated " + many(rest.length, "path") + " from the index"); }
      pc.die("error: pathspec '" + name + "' did not match any file(s) known to git");
    },
    restore(pc, args) {
      const { opts, rest, paths } = options(pc, args, { "--staged": "staged", "-S": "staged", "--worktree": "worktree", "-W": "worktree", "--source": true, "-s": true }, "restore");
      const { repo } = pc, specs = [...rest, ...(paths || [])], source = opts.source || opts.s;
      if (!specs.length) pc.fatal("you must specify path(s) to restore");
      if (opts.staged && !pc.headId) pc.fatal("could not resolve HEAD");
      const from = source ? pc.commit(pc.need(source)).files : opts.staged ? pc.headFiles : repo.index;
      const chosen = new Set();
      for (const spec of specs) {
        const found = pc.match(spec, new Set([...from.keys(), ...(opts.staged || source ? repo.index.keys() : [])]));
        if (!found.length) {
          if (repo.conflicts.has(spec)) pc.die("error: path '" + spec + "' is unmerged");
          pc.die("error: pathspec '" + spec + "' did not match any file(s) known to git");
        }
        found.forEach(p => chosen.add(p));
      }
      if (!opts.staged && !source) for (const path of repo.conflicts.keys()) if (specs.some(x => pc.match(x, [path]).length)) pc.die("error: path '" + path + "' is unmerged");
      for (const path of chosen) {
        const id = from.get(path);
        if (opts.staged) { repo.conflicts.delete(path); if (id) repo.index.set(path, id); else repo.index.delete(path); }
        if (!opts.staged || opts.worktree) { if (id) pc.work.set(path, pc.blob(id)); else pc.work.delete(path); }
      }
    },
    reset(pc, args) {
      const { opts, rest, paths } = options(pc, args, { "--soft": "soft", "--mixed": "mixed", "--hard": "hard" }, "reset");
      const { repo } = pc, mode = opts.hard || opts.soft || opts.mixed;
      const files = [...(paths || [])];
      if (rest.length && !pc.find(rest[0]) && !mode) files.push(...rest.splice(0));
      if (files.length) {
        for (const f of files) {
          if (!pc.match(f, new Set([...pc.headFiles.keys(), ...repo.index.keys()])).length) pc.need(f);
          for (const path of pc.match(f, new Set([...pc.headFiles.keys(), ...repo.index.keys()]))) {
            const id = (rest[0] ? pc.commit(pc.need(rest[0])).files : pc.headFiles).get(path);
            repo.conflicts.delete(path);
            if (id) repo.index.set(path, id); else repo.index.delete(path);
          }
        }
        return pc.listUnstaged();
      }
      const id = rest.length ? pc.need(rest[0]) : pc.headId;
      if (!id) { repo.index.clear(); return; }
      if (opts.soft && repo.conflicts.size) pc.fatal("Cannot do a soft reset in the middle of a merge.");
      repo.origHead = pc.headId;
      const { files: target } = pc.commit(id);
      if (opts.hard) pc.force(target); else if (!opts.soft) { repo.index = new Map(target); repo.conflicts.clear(); }
      if (pc.branch || id !== pc.headId) pc.moveHead(id, "reset: moving to " + (rest[0] || "HEAD"));
      if (!opts.soft) repo.merging = null;
      if (opts.hard) pc.say("HEAD is now at " + pc.short(id) + " " + pc.subject(id));
      else if (!opts.soft) pc.listUnstaged();
    },
    merge(pc, args) {
      const { opts, rest } = options(pc, args, { "--no-ff": "noff", "--ff-only": "only", "--abort": "abort", "--continue": "continue", "-m": true, "--no-edit": "same", "--squash": "squash" }, "merge");
      const { repo } = pc;
      if (opts.abort) {
        if (!repo.merging || repo.merging.kind !== "merge") pc.fatal("There is no merge to abort (MERGE_HEAD missing).");
        pc.force(pc.headFiles);
        repo.merging = null;
        repo.reflog.unshift({ id: pc.headId, note: "reset: moving to HEAD" });
        return;
      }
      if (opts.continue) {
        if (!repo.merging) pc.fatal("There is no merge in progress (MERGE_HEAD missing).");
        return GIT.commit(pc, []);
      }
      if (repo.conflicts.size) pc.die("error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
      pc.needFree();
      if (!rest.length) { if (repo.upstream.has(pc.branch)) rest.push(repo.upstream.get(pc.branch)); else pc.fatal("No remote for the current branch."); }
      const [name] = rest, id = pc.find(name);
      if (!id) pc.die("merge: " + name + " - not something we can merge");
      const kind = repo.heads.has(name) ? "branch" : repo.remotes.has(name) ? "remote-tracking branch" : repo.tags.has(name) ? "tag" : "commit";
      pc.mergeInto(id, name, { ...opts, message: opts.m ?? "Merge " + kind + " '" + name + "'" + pc.into() });
    },
    "cherry-pick": (pc, args) => pc.pick("cherry-pick", args),
    revert: (pc, args) => pc.pick("revert", args),
    rebase(pc, args) {
      const { opts, rest } = options(pc, args, { "--abort": "abort", "--continue": "continue", "--skip": "skip", "-i": "interactive", "--interactive": "interactive" }, "rebase");
      const { repo } = pc;
      if (opts.interactive) pc.unknown("git rebase -i");
      if (opts.abort || opts.continue || opts.skip) {
        const { rebase } = repo;
        if (!rebase) pc.fatal("No rebase in progress?");
        if (opts.abort) {
          pc.force(pc.commit(rebase.from).files);
          repo.head = { branch: rebase.branch };
          repo.heads.set(rebase.branch, rebase.from);
          repo.reflog.unshift({ id: rebase.from, note: "rebase (abort): returning to refs/heads/" + rebase.branch });
          repo.rebase = null;
          return;
        }
        if (opts.skip) pc.force(pc.headFiles);
        else {
          if (repo.conflicts.size) {
            for (const path of [...repo.conflicts.keys()].sort(byName)) pc.say(path + ": needs merge");
            pc.die("You must edit all merge conflicts and then\nmark them as resolved using git add");
          }
          const old = pc.commit(rebase.done.at(-1));
          if (treeId(repo.index) !== treeId(pc.headFiles)) {
            const id = pc.makeCommit({ files: repo.index, parents: [pc.headId], message: old.message, author: old.author, authorTime: old.authorTime }), before = pc.headFiles;
            pc.moveHead(id, "rebase (continue): " + pc.subject(id));
            pc.record(id, before, {});
          }
        }
        return pc.rebaseNext();
      }
      if (repo.rebase) pc.fatal("It seems that there is already a rebase-merge directory, and\nI wonder if you are in the middle of another rebase.");
      const name = rest[0] || repo.upstream.get(pc.branch);
      if (!name) pc.fatal("There is no tracking information for the current branch.");
      const onto = pc.find(name);
      if (!onto) pc.fatal("invalid upstream '" + name + "'");
      pc.startRebase(onto, name);
    },
    stash(pc, args) {
      const sub = args[0] && !args[0].startsWith("-") ? args[0] : "push", more = args[0] === sub ? args.slice(1) : args, { repo } = pc;
      if (sub === "list") { if (repo.stash.length) pc.say(repo.stash.map((s, i) => "stash@{" + i + "}: " + s.title).join("\n")); return; }
      if (sub === "clear") { repo.stash = []; return; }
      if (sub === "push" || sub === "save") {
        const { opts, rest } = options(pc, more, { "-m": true, "--message": true, "-u": "untracked", "--include-untracked": "untracked" }, "stash");
        if (!pc.headId) pc.die("You do not have the initial commit yet");
        if (repo.conflicts.size) pc.die([...repo.conflicts.keys()].map(p => p + ": needs merge").join("\n") + (opts.untracked ? "" : "\nerror: could not write index"));
        const { staged, unstaged, untracked } = pc.changes();
        if (!staged.length && !unstaged.length && !(opts.untracked && untracked.length)) return pc.say("No local changes to save");
        const head = pc.headId, where = (pc.branch || "(no branch)") + ": ", base = where + pc.short(head) + " " + pc.subject(head);
        const own = opts.m || opts.message || (sub === "save" && rest.join(" "));
        const now = new Map();
        for (const path of repo.index.keys()) if (pc.work.has(path)) now.set(path, pc.store(pc.work.get(path)));
        const index = pc.makeCommit({ files: repo.index, parents: [head], message: "index on " + base });
        const loose = opts.untracked ? pc.makeCommit({ files: new Map(untracked.map(p => [p, pc.store(pc.work.get(p))])), parents: [], message: "untracked files on " + base }) : null;
        const title = own ? "On " + where + own : "WIP on " + base;
        const id = pc.makeCommit({ files: now, parents: [head, index, ...(loose ? [loose] : [])], message: title, raw: true });
        repo.stash.unshift({ id, title, index, loose });
        const keep = pc.headFiles;
        if (loose) untracked.forEach(p => pc.work.delete(p));
        pc.force(keep);
        if (pc.branch) repo.reflog.unshift({ id: head, note: "reset: moving to HEAD" });
        return pc.say("Saved working directory and index state " + title);
      }
      if (!["pop", "apply", "drop", "show"].includes(sub)) pc.unknown("git stash " + sub);
      const which = Number((/(\d+)/.exec(more.find(a => /\d/.test(a)) || "") || [0, 0])[1]), item = repo.stash[which];
      if (!item) {
        if (!repo.stash.length) pc.die("No stash entries found.");
        pc.die("error: stash@{" + which + "} is not a valid reference");
      }
      const drop = () => { repo.stash.splice(which, 1); pc.say("Dropped " + (more.length ? "stash@{" : "refs/stash@{") + which + "} (" + item.id + ")"); };
      if (sub === "drop") return drop();
      const saved = pc.commit(item.id), base = pc.commit(saved.parents[0]).files;
      if (sub === "show") { const s = pc.fileStat(base, saved.files); return pc.say([...s.table, s.total].join("\n")); }
      const dirty = pc.changes();
      const touched = pc.compare(base, saved.files).flatMap(s => [s.path, s.from || s.path]);
      const clash = [...dirty.unstaged, ...dirty.staged].map(s => s.path).filter(p => touched.includes(p));
      if (clash.length) {
        pc.world.out("error: Your local changes to the following files would be overwritten by merge:\n" + [...new Set(clash)].sort(byName).map(p => "\t" + p + "\n").join("") + "Please commit your changes or stash them before you merge.\nAborting", "error");
        GIT.status(pc, []);
        if (sub === "pop") pc.say("The stash entry is kept in case you need it again.");
        throw new Stop();
      }
      const blocked = item.loose ? [...pc.commit(item.loose).files.keys()].filter(p => pc.work.has(p)) : [];
      if (blocked.length) pc.die(blocked.map(p => p + " already exists, no checkout").join("\n") + "\nerror: could not restore untracked files from stash\nThe stash entry is kept in case you need it again.");
      if (treeId(base) === treeId(saved.files)) pc.say("Already up to date.");
      const staged = new Map(repo.index), conflict = pc.applyStash(base, saved.files);
      if (item.loose) for (const [path, id] of pc.commit(item.loose).files) pc.work.set(path, pc.blob(id));
      if (!conflict) {
        // Los cambios vuelven sin preparar, salvo los archivos nuevos.
        const index = new Map(staged);
        for (const [path, id] of repo.index) if (!base.has(path) && saved.files.has(path) && !staged.has(path)) index.set(path, id);
        repo.index = index;
      }
      GIT.status(pc, []);
      if (conflict) { if (sub === "pop") pc.say("The stash entry is kept in case you need it again."); throw new Stop(); }
      if (sub === "pop") drop();
    },
    tag(pc, args) {
      const { opts, rest } = options(pc, args, { "-d": "remove", "-a": "note", "-m": true, "-l": "list", "--list": "list" }, "tag");
      const { repo } = pc;
      if (opts.note || opts.m) pc.unknown("git tag -a");
      if (!rest.length || opts.list) { if (repo.tags.size) pc.say([...repo.tags.keys()].sort(byName).join("\n")); return; }
      if (opts.remove) {
        for (const name of rest) {
          if (!repo.tags.has(name)) pc.die("error: tag '" + name + "' not found.");
          pc.say("Deleted tag '" + name + "' (was " + pc.short(repo.tags.get(name)) + ")");
          repo.tags.delete(name);
        }
        return;
      }
      if (repo.tags.has(rest[0])) pc.fatal("tag '" + rest[0] + "' already exists");
      const id = rest[1] ? pc.find(rest[1]) : pc.headId;
      if (!id) pc.fatal("Failed to resolve '" + (rest[1] || "HEAD") + "' as a valid ref.");
      repo.tags.set(rest[0], id);
    },
    rm(pc, args) {
      const { opts, rest, paths } = options(pc, args, { "--cached": "cached", "-r": "recursive", "-f": "force" }, "rm");
      const { repo } = pc, gone = [];
      for (const spec of [...rest, ...(paths || [])]) {
        const found = pc.match(spec, [...repo.index.keys(), ...repo.conflicts.keys()]);
        if (!found.length) pc.fatal("pathspec '" + spec + "' did not match any files");
        if (!opts.recursive && !found.includes(spec)) pc.fatal("not removing '" + spec + "' recursively without -r");
        gone.push(...found);
      }
      if (!opts.force && !opts.cached) {
        const { staged, unstaged } = pc.changes();
        const isNew = staged.filter(s => gone.includes(s.path)), edited = unstaged.filter(s => s.kind === "modified" && gone.includes(s.path));
        if (isNew.length) pc.die("error: the following file has changes staged in the index:\n    " + isNew[0].path + "\n(use --cached to keep the file, or -f to force removal)");
        if (edited.length) pc.die("error: the following file has local modifications:\n    " + edited[0].path + "\n(use --cached to keep the file, or -f to force removal)");
      }
      for (const path of gone) {
        repo.index.delete(path);
        repo.conflicts.delete(path);
        if (!opts.cached) pc.work.delete(path);
        pc.say("rm '" + path + "'");
      }
    },
    mv(pc, args) {
      const [from, to] = args, { repo } = pc;
      if (args.length !== 2) pc.unknown("git mv " + args.join(" "));
      if (!repo.index.has(from)) pc.fatal((pc.work.has(from) ? "not under version control" : "bad source") + ", source=" + from + ", destination=" + to);
      if (pc.work.has(to)) pc.fatal("destination exists, source=" + from + ", destination=" + to);
      repo.index.set(to, repo.index.get(from));
      repo.index.delete(from);
      pc.work.set(to, pc.work.get(from));
      pc.work.delete(from);
    },
    reflog(pc, args) {
      const most = args.map(a => /^-n?(\d+)$/.exec(a)).find(Boolean);
      if (pc.repo.reflog.length) pc.say(pc.repo.reflog.slice(0, most ? Number(most[1]) : undefined).map((r, i) => pc.short(r.id) + pc.labels(r.id) + " HEAD@{" + i + "}: " + r.note).join("\n"));
    },
    remote(pc, args) {
      const { opts, rest } = options(pc, args, { "-v": "verbose" }, "remote"), { repo } = pc;
      if (rest[0] === "add") {
        if (repo.url) pc.die("error: remote origin already exists.");
        repo.url = rest[2];
        return;
      }
      if (rest.length) pc.unknown("git remote " + rest[0]);
      if (repo.url) pc.say(opts.verbose ? "origin\t" + repo.url + " (fetch)\norigin\t" + repo.url + " (push)" : "origin");
    },
    fetch(pc, args) {
      const { opts, rest } = options(pc, args, { "--prune": "prune", "-p": "prune", "--all": "all" }, "fetch");
      pc.needRemote(rest[0]);
      pc.fetch({ prune: opts.prune, only: rest[1] });
    },
    pull(pc, args) {
      const { opts, rest } = options(pc, args, { "--rebase": "rebase", "--no-rebase": "merge", "--ff-only": "only", "--no-edit": "same" }, "pull");
      const { repo } = pc;
      if (!repo.url && !rest.length) pc.die("There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=<remote>/<branch> " + pc.branch + "\n");
      pc.needRemote(rest[0]);
      if (repo.conflicts.size) pc.die("error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
      const name = rest[1] || (repo.upstream.get(pc.branch) || "").replace("origin/", "");
      const how = () => (rebase ? "rebase against" : "merge with");
      const set = (pc.config && pc.config.get("pull.rebase")) || "", rebase = !opts.merge && (opts.rebase || set === "true");
      if (rebase) pc.needCommitted("pull with rebase");
      pc.fetch({ only: rest[1] });
      if (!name && !pc.branch) pc.die("You are not currently on a branch.\nPlease specify which branch you want to " + how() + ".\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n");
      if (!name) pc.die("There is no tracking information for the current branch.\nPlease specify which branch you want to " + how() + ".\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=origin/<branch> " + pc.branch + "\n");
      const id = repo.remotes.get("origin/" + name);
      if (!id) pc.fatal("couldn't find remote ref " + name);
      pc.needFree();
      if (rebase && pc.headId && !pc.ancestors(id).has(pc.headId)) return pc.startRebase(id, id, "pull --rebase");
      if (!pc.headId || pc.ancestors(id).has(pc.headId) || pc.ancestors(pc.headId).has(id)) {
        if (pc.headId && pc.ancestors(pc.headId).has(id)) return pc.say(rebase && pc.headId !== id ? "Current branch " + pc.branch + " is up to date." : "Already up to date.");
      } else if (opts.only) pc.divergent();
      else if (!rebase && !opts.merge && set !== "false") {
        pc.die("hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint: \nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\nhint: \nhint: You can replace \"git config\" with \"git config --global\" to set a default\nhint: preference for all repositories. You can also pass --rebase, --no-rebase,\nhint: or --ff-only on the command line to override the configured default per\nhint: invocation.\nfatal: Need to specify how to reconcile divergent branches.");
      }
      pc.mergeInto(id, id, { message: "Merge branch '" + name + "' of " + repo.url.replace(/\.git$/, "") + pc.into(), pull: true });
    },
    push(pc, args) {
      const { opts, rest } = options(pc, args, { "-u": "up", "--set-upstream": "up", "-f": "force", "--force": "force", "--force-with-lease": "lease", "--delete": "remove", "-d": "remove", "--tags": "tags" }, "push");
      const { repo, world } = pc;
      if (!repo.url && !rest.length) pc.fatal("No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n");
      pc.needRemote(rest[0]);
      if (opts.tags) pc.unknown("git push --tags");
      const own = pc.branch;
      let [, name] = rest;
      if (!name) {
        if (!own) pc.fatal("You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push origin HEAD:<name-of-remote-branch>\n");
        if (!repo.upstream.has(own) && !opts.up) pc.fatal("The current branch " + own + " has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin " + own + "\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n");
        name = own;
      }
      const { remote } = world, to = "To " + repo.url, wide = Math.max(name.length, 10);
      const pad = text => text.padEnd(Math.max(17, text.length));
      if (opts.remove) {
        if (!remote.has(name)) pc.die("error: unable to delete '" + name + "': remote ref does not exist\nerror: failed to push some refs to '" + repo.url + "'");
        remote.delete(name);
        repo.remotes.delete("origin/" + name);
        return pc.say(to + "\n - " + pad("[deleted]") + " " + name);
      }
      if (name === "HEAD") name = own;
      const id = repo.heads.get(name) || repo.tags.get(name);
      if (!id) pc.die("error: src refspec " + name + " does not match any\nerror: failed to push some refs to '" + repo.url + "'");
      const old = remote.get(name), track = () => {
        if (!opts.up) return;
        repo.upstream.set(name, "origin/" + name);
        pc.say("branch '" + name + "' set up to track 'origin/" + name + "'.");
      };
      if (old === id) { pc.say("Everything up-to-date"); repo.remotes.set("origin/" + name, id); return track(); }
      const forward = !old || pc.ancestors(id).has(old), seen = repo.remotes.get("origin/" + name);
      const reject = (why, hint) => pc.die(to + "\n ! " + pad("[rejected]") + " " + name + " -> " + name + " (" + why + ")\nerror: failed to push some refs to '" + repo.url + "'" + hint);
      if (!forward && opts.lease && seen !== old) reject("stale info", "");
      if (!forward && !opts.force && !opts.lease) {
        const tail = "\nhint: See the 'Note about fast-forwards' in 'git push --help' for details.";
        if (!repo.known.has(old)) reject("fetch first", "\nhint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: 'git pull' before pushing again." + tail);
        reject("non-fast-forward", name === own ? "\nhint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again." + tail
          : "\nhint: Updates were rejected because a pushed branch tip is behind its remote\nhint: counterpart. If you want to integrate the remote changes, use 'git pull'\nhint: before pushing again." + tail);
      }
      remote.set(name, id);
      if (repo.heads.has(name)) repo.remotes.set("origin/" + name, id);
      pc.say(to + "\n" + (!old ? " * " + pad(repo.heads.has(name) ? "[new branch]" : "[new tag]") + " " + name + " -> " + name
        : (forward ? "   " : " + ") + pad(pc.short(old) + (forward ? ".." : "...") + pc.short(id)) + " " + name + " -> " + name + (forward ? "" : " (forced update)")), wide);
      track();
    },
    clone(pc) { pc.unknown("git clone"); }
  };

  Object.assign(Computer.prototype, {
    newBranch(name, start, soon) {
      const { repo } = this;
      if (!/^[^\s~^:?*[\\]+$/.test(name) || /^-|\.\.|\/$|\.lock$/.test(name)) this.fatal("'" + name + "' is not a valid branch name");
      if (repo.heads.has(name)) this.fatal("a branch named '" + name + "' already exists");
      const id = start ? this.find(start) : this.headId;
      if (start && !id) this.fatal(soon ? "invalid reference: " + start : "not a valid object name: '" + start + "'");
      if (!id) { if (soon) { repo.head = { branch: name }; return; } this.fatal("not a valid object name: '" + this.branch + "'"); }
      if (soon) { this.pendingBranch = { name, id, track: repo.remotes.has(start) && start }; return; }
      repo.heads.set(name, id);
      if (repo.remotes.has(start)) { repo.upstream.set(name, start); this.say("branch '" + name + "' set up to track '" + start + "'."); }
    },
    leaving(next, old) {
      const { repo } = this;
      if (!old && (repo.merging || repo.rebase)) this.fatal("cannot switch branch while " + (repo.rebase ? "rebasing" : { merge: "merging", "cherry-pick": "cherry-picking", revert: "reverting" }[repo.merging.kind]) + "\nConsider \"git " + (repo.rebase ? "rebase" : repo.merging.kind) + " --quit\" or \"git worktree add\".");
      if (repo.conflicts.size) this.die([...repo.conflicts.keys()].sort(byName).map(p => p + ": needs merge").join("\n") + "\nerror: you need to resolve your current index first");
      this.checkout(next ? this.commit(next).files : new Map());
    },
    // Los cambios sin guardar que siguen ahí al cambiar de commit.
    kept(id) {
      const { staged, unstaged } = this.changes(id && this.commit(id).files), rows = new Map();
      for (const s of [...staged, ...unstaged]) for (const path of s.from ? [s.path, s.from] : [s.path]) rows.set(path, path === s.from ? "D" : { "new file": "A", renamed: "A", modified: "M", deleted: "D" }[s.kind]);
      for (const [path, letter] of [...rows].sort((a, b) => byName(a[0], b[0]))) this.say(letter + "\t" + path);
    },
    go(name, created) {
      const { repo } = this, from = repo.head.branch || repo.head.id, wasDetached = !repo.head.branch && repo.head.id;
      if (created && !this.pendingBranch) { this.say("Switched to a new branch '" + name + "'"); return; }
      if (name === "-") {
        if (!repo.previous || !this.find(repo.previous)) this.fatal("invalid reference: @{-1}");
        if (!repo.heads.has(repo.previous) && !this.world.oldStyle) this.fatal("a branch is expected, got commit '" + repo.previous + "'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.");
        if (!repo.heads.has(repo.previous)) return this.detach(repo.previous, repo.previous);
        name = repo.previous;
      }
      let id = created ? this.pendingBranch.id : repo.heads.get(name), track = created && this.pendingBranch.track;
      if (!created && !id && repo.remotes.has("origin/" + name)) { track = "origin/" + name; id = repo.remotes.get(track); created = "auto"; }
      if (!id) {
        if (this.find(name)) this.fatal("a branch is expected, got " + (name === "HEAD" && this.branch ? "'refs/heads/" + this.branch + "'" : (repo.tags.has(name) ? "tag" : repo.remotes.has(name) ? "remote branch" : "commit") + " '" + name + "'") + "\nhint: If you want to detach HEAD at the commit, try again with the --detach option.");
        this.fatal("invalid reference: " + name);
      }
      if (!created && repo.merging && !this.world.oldStyle) this.leaving(id);
      if (!created && name === repo.head.branch) { repo.previous = name; if (id) repo.reflog.unshift({ id, note: "checkout: moving from " + name + " to " + name }); this.kept(); this.say("Already on '" + name + "'"); if (repo.merging && repo.merging.kind !== "merge" && !repo.conflicts.size) { this.say("warning: cancelling a " + repo.merging.kind.replace("-pick", " picking") + " in progress"); repo.merging = null; } if (this.trackingText().length) this.say(this.trackingText().join("\n")); return; }
      this.leaving(id, this.world.oldStyle);
      this.pendingBranch = null;
      if (created !== true) this.kept(id);
      if (created) repo.heads.set(name, id);
      if (wasDetached && wasDetached !== id) {
        const alone = this.list([wasDetached], [...repo.heads.values(), ...repo.remotes.values(), ...repo.tags.values()]);
        if (alone.length) this.say("Warning: you are leaving " + many(alone.length, "commit") + " behind, not connected to\nany of your branches:\n\n" + alone.slice(0, 4).map(x => "  " + this.short(x) + " " + this.subject(x)).join("\n") + "\n\nIf you want to keep " + (alone.length === 1 ? "it" : "them") + " by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> " + this.short(wasDetached) + "\n");
        else this.say("Previous HEAD position was " + this.short(wasDetached) + " " + this.subject(wasDetached));
      }
      repo.previous = from;
      repo.head = { branch: name };
      repo.reflog.unshift({ id, note: "checkout: moving from " + from + " to " + name });
      if (track) { repo.upstream.set(name, track); this.say("branch '" + name + "' set up to track '" + track + "'."); }
      this.say("Switched to " + (created ? "a new branch" : "branch") + " '" + name + "'");
      if (!created && this.trackingText().length) this.say(this.trackingText().join("\n"));
    },
    detach(id, name, quiet) {
      const { repo } = this, from = repo.head.branch || repo.head.id, wasDetached = !repo.head.branch && repo.head.id;
      this.leaving(id, this.world.oldStyle);
      repo.previous = from;
      repo.head = { id, from: id, name: repo.tags.has(name) || repo.remotes.has(name) ? name : this.short(id) };
      repo.reflog.unshift({ id, note: "checkout: moving from " + from + " to " + name });
      this.kept();
      if (wasDetached && wasDetached !== id) this.say("Previous HEAD position was " + this.short(wasDetached) + " " + this.subject(wasDetached));
      else if (!wasDetached && !quiet) this.say("Note: switching to '" + name + "'.\n\nYou are in 'detached HEAD' state. You can look around, make experimental\nchanges and commit them, and you can discard any commits you make in this\nstate without impacting any branches by switching back to a branch.\n\nIf you want to create a new branch to retain commits you create, you may\ndo so (now or later) by using -c with the switch command. Example:\n\n  git switch -c <new-branch-name>\n\nOr undo this operation with:\n\n  git switch -\n\nTurn off this advice by setting config variable advice.detachedHead to false\n");
      this.say("HEAD is now at " + this.short(id) + " " + this.subject(id));
    },
    listUnstaged() {
      const { unstaged } = this.changes();
      if (unstaged.length) this.say("Unstaged changes after reset:\n" + unstaged.map(s => (s.kind === "deleted" ? "D" : "M") + "\t" + s.path).join("\n"));
    },
    divergent() { this.die("hint: Diverging branches can't be fast-forwarded, you need to either:\nhint: \nhint: \tgit merge --no-ff\nhint: \nhint: or:\nhint: \nhint: \tgit rebase\nhint: \nhint: Disable this message with \"git config advice.diverging false\"\nfatal: Not possible to fast-forward, aborting."); },
    mergeInto(id, name, { noff, only, squash, message, pull }) {
      const { repo } = this, head = this.headId;
      if (squash) this.unknown("git merge --squash");
      if (head && this.ancestors(head).has(id)) return this.say("Already up to date.");
      const label = pull ? "pull" : "merge " + name;
      const forward = !head || this.ancestors(id).has(head);
      if (forward && !noff) {
        const before = this.headFiles, after = this.commit(id).files, stat = this.fileStat(before, after);
        if (head) this.say("Updating " + this.short(head) + ".." + this.short(id));
        this.checkout(after, "merge");
        repo.origHead = head;
        this.moveHead(id, label + ": Fast-forward");
        if (head) this.say(["Fast-forward", ...stat.table, ...(stat.count ? [stat.total] : []), ...stat.notes].join("\n"));
        return;
      }
      if (only) this.divergent();
      const base = this.mergeBase(head, id), { staged } = this.changes();
      if (!base) this.fatal("refusing to merge unrelated histories");
      if (staged.length) this.die("error: Your local changes to the following files would be overwritten by merge:\n  " + staged.map(s => s.path).join(" ") + "\nMerge with strategy ort failed.");
      repo.origHead = head;
      const conflict = this.apply(this.commit(base).files, this.commit(id).files, name, "merge");
      if (conflict) {
        repo.merging = { kind: "merge", id, message };
        this.die("Automatic merge failed; fix conflicts and then commit the result.");
      }
      const before = this.headFiles, made = this.makeCommit({ files: repo.index, parents: [head, id], message });
      this.moveHead(made, label + ": Merge made by the 'ort' strategy.");
      const stat = this.fileStat(before, repo.index);
      this.say(["Merge made by the 'ort' strategy.", ...stat.table, ...(stat.count ? [stat.total] : []), ...stat.notes].join("\n"));
    },
    // cherry-pick aplica un commit; revert aplica lo contrario.
    pick(kind, args) {
      const { opts, rest } = options(this, args, { "--abort": "abort", "--continue": "continue", "--skip": "skip", "--no-edit": "same" }, kind);
      const { repo } = this;
      if (opts.abort || opts.continue || opts.skip) {
        if (!repo.merging || repo.merging.kind !== kind) this.die("error: no cherry-pick or revert in progress\nfatal: " + kind + " failed");
        if (opts.continue) {
          if (repo.conflicts.size) this.die("error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.");
          const { todo } = repo.merging;
          GIT.commit(this, []);
          return todo.length && !this.failed ? this.pick(kind, todo) : undefined;
        }
        const { todo, start } = repo.merging;
        repo.merging = null;
        if (opts.skip) { this.force(this.headFiles); return todo.length ? this.pick(kind, todo) : undefined; }
        this.force(this.commit(start).files);
        if (start !== this.headId) this.moveHead(start, "reset: moving to " + start);
        return;
      }
      if (!rest.length) this.die("usage: git " + kind + " <commit>...");
      if (repo.conflicts.size) this.die("error: " + (kind === "revert" ? "Reverting" : "Cherry-picking") + " is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: " + kind + " failed");
      const start = this.headId;
      for (const [at, name] of rest.entries()) {
        const id = this.find(name), todo = rest.slice(at + 1).map(x => this.find(x) || x);
        if (!id) this.fatal("bad revision '" + name + "'");
        const c = this.commit(id);
        if (c.parents.length > 1) this.die("error: commit " + id + " is a merge but no -m option was given.\nfatal: " + kind + " failed");
        const { staged } = this.changes();
        if (staged.length) this.die("error: your local changes would be overwritten by " + kind + ".\nhint: commit your changes or stash them to proceed.\nfatal: " + kind + " failed");
        const parent = c.parents[0] ? this.commit(c.parents[0]).files : new Map(), title = this.subject(id);
        const undo = kind === "revert", label = this.short(id) + " (" + title + ")";
        const again = undo && /^Revert "(.*)"$/.exec(title);
        const message = undo ? (again ? (/^Revert "/.test(again[1]) ? "Revert \"" + title + "\"" : "Reapply \"" + again[1] + "\"") : "Revert \"" + title + "\"") + "\n\nThis reverts commit " + id + "." : c.message;
        const conflict = undo ? this.apply(c.files, parent, c.parents[0] ? "parent of " + label : "(empty tree)", "merge", "\nfatal: revert failed") : this.apply(parent, c.files, label, "merge", "\nfatal: cherry-pick failed");
        if (conflict) {
          repo.merging = { kind, id, message, todo, start };
          this.die("error: could not " + (undo ? "revert" : "apply") + " " + this.short(id) + "... " + title + "\nhint: After resolving the conflicts, mark them with\nhint: \"git add/rm <pathspec>\", then run\nhint: \"git " + kind + " --continue\".\nhint: You can instead skip this commit with \"git " + kind + " --skip\".\nhint: To abort and get back to the state before \"git " + kind + "\",\nhint: run \"git " + kind + " --abort\".");
        }
        const before = this.headFiles;
        if (treeId(repo.index) === treeId(before)) {
          if (!undo) repo.merging = { kind, id, message, todo, start };
          GIT.status(this, []);
          if (undo) throw new Stop();
          repo.merging = undo ? null : { kind, id, message, todo, start };
          this.die(EMPTY_PICK);
        }
        const made = this.makeCommit({ files: repo.index, parents: [this.headId], message, ...(!undo && { author: c.author, authorTime: c.authorTime }) });
        this.moveHead(made, kind + ": " + this.subject(made));
        this.record(made, before, { showDate: true });
      }
    },
    needCommitted(what) {
      const { staged, unstaged } = this.changes();
      if (!this.repo.conflicts.size && !staged.length && !unstaged.length) return;
      for (const path of [...this.repo.conflicts.keys()].sort(byName)) this.say(path + ": needs merge");
      this.die((unstaged.length || this.repo.conflicts.size ? "error: cannot " + what + ": You have unstaged changes.\n" + (staged.length || this.repo.conflicts.size ? "error: additionally, your index contains uncommitted changes.\n" : "") : "error: cannot " + what + ": Your index contains uncommitted changes.\n") + "error: Please commit or stash them.");
    },
    startRebase(onto, name, label = "rebase") {
      const { repo } = this, head = this.headId, { branch } = this;
      this.needCommitted("rebase");
      if (this.ancestors(head).has(onto) && !this.list([head], [onto]).some(id => this.commit(id).parents.length > 1)) return this.say("Current branch " + branch + " is up to date.");
      repo.origHead = head;
      if (this.ancestors(onto).has(head)) {
        this.checkout(this.commit(onto).files);
        repo.heads.set(branch, onto);
        repo.reflog.unshift({ id: onto, note: label + " (start): checkout " + name }, { id: onto, note: label + " (finish): returning to refs/heads/" + branch });
        repo.reflog.splice(0, 2, repo.reflog[1], repo.reflog[0]);
        return this.say("Successfully rebased and updated " + (branch ? "refs/heads/" + branch : "detached HEAD") + ".");
      }
      // Los que ya están del otro lado con los mismos cambios no se repiten.
      const patch = id => { const c = this.commit(id); return this.diffText(this.compare(c.parents[0] ? this.commit(c.parents[0]).files : new Map(), c.files)).filter(l => !/^(?:index|@@) /.test(l)).join("\n"); };
      const there = new Set(this.list([onto], [head]).filter(id => this.commit(id).parents.length < 2).map(patch));
      const mine = this.list([head], [onto]).filter(id => this.commit(id).parents.length < 2).reverse(), todo = mine.filter(id => !there.has(patch(id)));
      for (const id of mine) if (!todo.includes(id)) this.say("warning: skipped previously applied commit " + this.short(id));
      if (todo.length < mine.length) this.say("hint: use --reapply-cherry-picks to include skipped commits\nhint: Disable this message with \"git config advice.skippedCherryPicks false\"");
      this.checkout(this.commit(onto).files);
      repo.head = { id: onto, from: onto, name: this.short(onto) };
      repo.reflog.unshift({ id: onto, note: label + " (start): checkout " + name });
      repo.rebase = { onto, branch, from: head, todo, done: [], label };
      this.rebaseNext();
    },
    rebaseNext() {
      const { repo } = this, { rebase } = repo;
      while (rebase.todo.length) {
        const id = rebase.todo.shift(), c = this.commit(id);
        rebase.done.push(id);
        // Si el commit ya está justo encima, no hace falta copiarlo.
        const base = c.parents[0] ? this.commit(c.parents[0]).files : new Map();
        const conflict = this.apply(base, c.files, this.short(id) + " (" + this.subject(id) + ")", "merge");
        if (conflict) this.die("error: could not apply " + this.short(id) + "... " + this.subject(id) + "\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: \"git add/rm <conflicted_files>\", then run \"git rebase --continue\".\nhint: You can instead skip this commit: run \"git rebase --skip\".\nhint: To abort and get back to the state before \"git rebase\", run \"git rebase --abort\".\nCould not apply " + this.short(id) + "... " + this.subject(id));
        if (treeId(repo.index) === treeId(this.headFiles)) { this.say("dropping " + id + " " + this.subject(id) + " -- patch contents already upstream"); continue; }
        const made = this.makeCommit({ files: repo.index, parents: [this.headId], message: c.message, author: c.author, authorTime: c.authorTime });
        this.moveHead(made, rebase.label + " (pick): " + this.subject(made));
      }
      const id = this.headId;
      repo.heads.set(rebase.branch, id);
      repo.head = { branch: rebase.branch };
      repo.reflog.unshift({ id, note: rebase.label + " (finish): returning to refs/heads/" + rebase.branch });
      repo.rebase = null;
      this.say("Successfully rebased and updated " + (rebase.branch ? "refs/heads/" + rebase.branch : "detached HEAD") + ".");
    },
    // Como apply, pero desde lo que hay en el índice y con los nombres de stash.
    applyStash(base, theirs) {
      const { repo } = this, ours = new Map(repo.index), conflicts = new Map(), text = new Map();
      for (const path of [...new Set([...base.keys(), ...theirs.keys()])].sort(byName)) {
        const o = base.get(path), a = ours.get(path), b = theirs.get(path);
        if (a === b || o === b) continue;
        if (o === a) { if (b) { repo.index.set(path, b); text.set(path, this.blob(b)); } else { repo.index.delete(path); this.work.delete(path); } continue; }
        const merged = mergeText(o ? this.blob(o) : "", a ? this.blob(a) : "", b ? this.blob(b) : "", "Updated upstream", "Stashed changes");
        this.say("Auto-merging " + path);
        text.set(path, merged.text);
        if (merged.conflict) {
          conflicts.set(path, { base: o, ours: a, theirs: b, kind: "both modified" });
          repo.index.delete(path);
          this.say("CONFLICT (content): Merge conflict in " + path);
        } else repo.index.set(path, this.store(merged.text));
      }
      for (const [path, value] of text) this.work.set(path, value);
      repo.conflicts = conflicts;
      return conflicts.size > 0;
    },
    needRemote(name) {
      if (name && name !== "origin") this.fatal("'" + name + "' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.");
      if (!this.repo.url) this.fatal("'origin' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.");
    },
    fetch({ prune, only } = {}) {
      const { repo, world } = this, rows = [], from = "From " + repo.url.replace(/\.git$/, "");
      const names = [...world.remote.keys()].sort(byName).filter(n => !only || n === only);
      if (only && !names.length) this.fatal("couldn't find remote ref " + only);
      const gone = prune ? [...repo.remotes.keys()].filter(n => !world.remote.has(n.replace("origin/", ""))) : [];
      const wide = Math.max(10, ...names.map(n => n.length)), pad = (sign, text) => " " + sign + " " + text.padEnd(17) + " ";
      for (const name of gone) { repo.remotes.delete(name); rows.push(pad("-", "[deleted]") + "(none)".padEnd(wide) + " -> " + name); }
      for (const name of names) {
        const id = world.remote.get(name), old = repo.remotes.get("origin/" + name);
        for (const x of this.ancestors(id)) repo.known.add(x);
        if (only) rows.push(pad("*", "branch") + name.padEnd(wide) + " -> FETCH_HEAD");
        if (old === id) continue;
        repo.remotes.set("origin/" + name, id);
        const forward = old && this.ancestors(id).has(old);
        rows.push((!old ? pad("*", "[new branch]") : pad(forward ? " " : "+", this.short(old) + (forward ? ".." : "...") + this.short(id))) + name.padEnd(wide) + " -> origin/" + name + (old && !forward ? "  (forced update)" : ""));
      }
      if (rows.length) this.say([from, ...rows].join("\n"));
    }
  });

  // ===== La consola =====
  // Separa una línea en órdenes: [{ words: [{ text, quoted }], file, append, then }]
  function parse(line) {
    const orders = [];
    let words = [], word = null, file = null, append = false, quote = "", waiting = false;
    const add = (c, quoted) => { word ??= { text: "", quoted: false }; word.text += c; if (quoted) word.quoted = true; };
    const end = () => { if (!word) return; if (waiting) { file = word.text; waiting = false; } else words.push(word); word = null; };
    const close = then => { end(); if (words.length || file) orders.push({ words, file, append, then }); words = []; file = null; append = false; };
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quote) {
        if (c === quote) quote = "";
        else if (c === "\\" && quote === "\"" && /["\\$`]/.test(line[i + 1] || "")) add(line[++i], true);
        else add(c, true);
      } else if (c === "'" || c === "\"") { quote = c; add("", true); }
      else if (c === "\\") add(line[++i] || "", true);
      else if (/\s/.test(c)) end();
      else if (c === "#" && !word) break;
      else if (c === ">") { end(); append = line[i + 1] === ">"; if (append) i++; waiting = true; }
      else if (c === "&" && line[i + 1] === "&") { i++; close("&&"); }
      else if (c === ";") close(";");
      else if (/[|&<`$()]/.test(c) && !(c === "$" && !/[\w({]/.test(line[i + 1] || ""))) throw new Error(c);
      else add(c, false);
    }
    if (quote) throw new Error("quote");
    close("");
    return orders;
  }
  const SHELL = {
    echo(pc, args, print) {
      let text = args, lines = true, codes = false;
      while (/^-[ne]+$/.test(text[0] || "")) { if (text[0].includes("n")) lines = false; if (text[0].includes("e")) codes = true; text = text.slice(1); }
      print(unescape(text.join(" "), codes) + (lines ? "\n" : ""));
    },
    printf(pc, [format = "", ...values], print) { print(unescape(format, true).replace(/%s|%%/g, m => (m === "%%" ? "%" : values.shift() ?? ""))); },
    cat(pc, args, print) {
      for (const name of args) {
        if (!pc.work.has(name)) { pc.die("cat: " + name + ": " + (pc.isFolder(name) ? "Is a directory" : "No such file or directory")); }
        print(pc.work.get(name));
      }
    },
    ls(pc, args, print) {
      const all = args.some(a => /^-\w*a/.test(a)), [folder = "."] = args.filter(a => a[0] !== "-"), clean = folder.replace(/^\.\/?|\/$/g, "");
      if (clean && pc.work.has(clean)) return print(clean + "\n");
      if (clean && !pc.isFolder(clean)) pc.die("ls: cannot access '" + folder + "': No such file or directory");
      const lead = clean ? clean + "/" : "", names = new Set(all && !clean && pc.repo ? [".", "..", ".git"] : all ? [".", ".."] : []);
      for (const path of [...pc.work.keys(), ...pc.folders]) if (path.startsWith(lead)) names.add(path.slice(lead.length).split("/")[0]);
      const list = [...names].filter(n => n && (all || n[0] !== ".")).sort(byName);
      if (list.length) print(list.join("\n") + "\n");
    },
    touch(pc, args) { for (const name of args) if (!pc.work.has(name)) pc.write(name, "", "touch: cannot touch '" + name + "'"); },
    mkdir(pc, args) {
      for (const name of args.filter(a => a !== "-p")) {
        if (pc.isFolder(name) && !args.includes("-p")) pc.die("mkdir: cannot create directory ‘" + name + "’: File exists");
        name.split("/").forEach((_, i, parts) => pc.folders.add(parts.slice(0, i + 1).join("/")));
      }
    },
    rm(pc, args) {
      const deep = args.some(a => /^-\w*r/.test(a)), quiet = args.some(a => /^-\w*f/.test(a));
      for (const raw of args.filter(a => a[0] !== "-")) {
        const name = raw.replace(/\/$/, "");
        if (name === ".git" && deep) { pc.repo = null; continue; }
        if (pc.work.has(name)) { pc.keepFolder(name); pc.work.delete(name); }
        else if (pc.isFolder(name)) {
          if (!deep) pc.die("rm: cannot remove '" + raw + "': Is a directory");
          for (const path of [...pc.work.keys()]) if (path.startsWith(name + "/")) pc.work.delete(path);
          for (const path of [...pc.folders]) if (path === name || path.startsWith(name + "/")) pc.folders.delete(path);
        } else if (!quiet) pc.die("rm: cannot remove '" + raw + "': No such file or directory");
      }
    },
    mv(pc, args) {
      const [from, last] = args;
      if (args.length !== 2) pc.unknown("mv con más de dos nombres");
      const to = pc.isFolder(last) ? last.replace(/\/$/, "") + "/" + from.split("/").pop() : last;
      if (!pc.work.has(from)) pc.die("mv: cannot stat '" + from + "': No such file or directory");
      const text = pc.work.get(from);
      pc.write(to, text, "mv: cannot move '" + from + "' to '" + to + "'");
      pc.work.delete(from);
    },
    cp(pc, args) {
      const [from, last] = args;
      if (args.length !== 2) pc.unknown("cp con más de dos nombres");
      if (!pc.work.has(from)) pc.die("cp: cannot stat '" + from + "': No such file or directory");
      const to = pc.isFolder(last) ? last.replace(/\/$/, "") + "/" + from.split("/").pop() : last;
      pc.write(to, pc.work.get(from), "cp: cannot create regular file '" + to + "'");
    },
    sed(pc, args) {
      const [flag, rule = "", name] = args, parts = /^s([/|#])((?:\\.|(?!\1).)*)\1((?:\\.|(?!\1).)*)\1(g?)$/.exec(rule), drop = /^(\d+)d$/.exec(rule);
      if (flag !== "-i" || !name || (!parts && !drop)) pc.unknown("sed " + args.join(" "));
      if (!pc.work.has(name)) pc.die("sed: can't read " + name + ": No such file or directory");
      const lines = toLines(pc.work.get(name));
      if (drop) lines.splice(Number(drop[1]) - 1, 1);
      const change = parts && new RegExp(parts[2].replace(/\\([/|#])/g, "$1").replace(/\\([+?(){}|])|([+?(){}|])/g, (_, sign, plain) => sign || "\\" + plain), parts[4] ? "g" : ""); // en sed, + y ( son letras comunes
      pc.work.set(name, lines.map(l => (change ? l.replace(/\n$/, "").replace(change, (hit, ...groups) => parts[3].replace(/\\(\d)|\\(.)|&/g, (one, n, c) => (n ? groups[n - 1] : c || hit))) + (l.endsWith("\n") ? "\n" : "") : l)).join(""));
    },
    pwd(pc, args, print) { print("/proyecto\n"); },
    clear() { /* la pantalla la limpia la app */ },
    git(pc, args) {
      const [name, ...more] = args;
      if (!name) pc.unknown("git sin nada más");
      if (name === "--version") return pc.say("git version 2.43.0");
      if (!Object.hasOwn(GIT, name)) {
        const near = Object.keys(GIT).filter(x => distance(x, name) <= 2).sort((a, b) => distance(a, name) - distance(b, name)); // Git puede sugerir otros
        if (!near.length) pc.unknown("git " + name);
        pc.die("git: '" + name + "' is not a git command. See 'git --help'.\n\nThe most similar command is\n\t" + near[0]);
      }
      if (name !== "init" && name !== "config" && name !== "clone") pc.needRepo();
      pc.pendingBranch = null;
      pc.world.oldStyle = name === "checkout";
      GIT[name](pc, more);
    }
  };
  function distance(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) row = row.reduce((next, _, j) => [...next, j ? Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : i], []);
    return row[b.length];
  }
  const unescape = (text, yes) => (yes ? text.replace(/\\([nt\\"])/g, (_, c) => ({ n: "\n", t: "\t", "\\": "\\", "\"": "\"" })[c]) : text);
  Object.assign(Computer.prototype, {
    isFolder(name) {
      const clean = name.replace(/^\.\/|\/$/g, "");
      return clean === "." || clean === "" || this.folders.has(clean) || [...this.work.keys()].some(p => p.startsWith(clean + "/"));
    },
    // Al borrar el último archivo, la carpeta queda.
    keepFolder(path) { path.split("/").slice(0, -1).forEach((_, i, parts) => this.folders.add(parts.slice(0, i + 1).join("/"))); },
    write(path, text, who) {
      const clean = path.replace(/^\.\//, ""), folder = clean.split("/").slice(0, -1).join("/");
      if (folder && !this.isFolder(folder)) this.die(who + ": No such file or directory");
      if (this.isFolder(clean)) this.die(who + ": Is a directory");
      this.work.set(clean, text);
    },
    // Una orden. Devuelve si salió bien.
    order({ words, file, append }) {
      const { world } = this;
      this.failed = false;
      try {
        if (!words.length) { this.write(file, append ? this.work.get(file) ?? "" : "", "bash: " + file); return true; }
        const [{ text: name }, ...rest] = words;
        const args = rest.flatMap(w => {
          if (w.quoted || !/[*?]/.test(w.text)) return [w.text.replace(/^\.\/(?=.)/, "")];
          const pattern = new RegExp("^" + w.text.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*").replace(/\?/g, "[^/]") + "$");
          const found = [...new Set([...this.work.keys()].map(p => p.split("/").slice(0, w.text.split("/").length).join("/")))].filter(p => pattern.test(p) && p[0] !== ".").sort(byName);
          return found.length ? found : [w.text];
        });
        if (!Object.hasOwn(SHELL, name)) {
          if (/^(?:cd|nano|vim?|code|npm|node|less|grep|head|tail|curl|sudo|pkg|gh|diff|find|wc)$/.test(name)) world.note("Esta terminal de práctica tiene solo git, echo, printf, cat, ls, rm, mv, cp, mkdir, touch y sed -i.");
          else if (Object.hasOwn(GIT, name)) world.note("¿Falta git al principio? git " + name);
          this.die("bash: " + name + ": command not found");
        }
        let text = "";
        const quiet = world.capture;
        if (file) world.capture = t => { text += t + "\n"; };
        try { SHELL[name](this, args, t => { if (file) text += t; else world.print(t); }); } finally { world.capture = quiet; }
        if (file) this.write(file, append ? (this.work.get(file.replace(/^\.\//, "")) ?? "") + text : text, "bash: " + file);
        return !this.failed;
      } catch (error) {
        if (error instanceof Stop) return false;
        throw error;
      }
    }
  });

  // ===== El mundo: tu computadora, la de Luis y el servidor =====
  return function createGit(setup = "", REMOTE = "https://github.com/equipo/tienda.git") {
    const world = {
      commits: new Map(), blobs: new Map(), remote: new Map(), steps: 0, capture: null, lines: [], hints: [],
      get time() { return START + world.steps * 60; },
      print(text) { if (text) world.lines.push({ kind: "out", text: text.replace(/\n$/, ""), open: !text.endsWith("\n") }); },
      out(text, kind = "out") { if (world.capture && kind === "out") world.capture(text); else world.lines.push({ kind, text }); },
      note(text) { world.hints.push(text); }
    };
    const people = { yo: new Computer(world, { name: "Bernard", email: "bernard@ejemplo.com" }), luis: null };
    // Una línea completa. Devuelve { lines, notes, ok }.
    function run(line) {
      world.lines = [];
      world.hints = [];
      world.steps++;
      const other = /^@(\w+)\s+/.exec(line.trim());
      let pc = people.yo, ok = true;
      const text = other ? line.trim().slice(other[0].length) : line.trim();
      if (other && other[1] === "luis" && people.luis) pc = people.luis;
      else if (other && other[1] === "origin") { shareProject(text); return { lines: world.lines, notes: [], ok }; }
      else if (other) { world.out("bash: " + text.split(" ")[0] + ": command not found", "error"); return { lines: world.lines, notes: [], ok: false }; }
      try {
        for (const [i, one] of parse(text).entries()) {
          if (i && parse.last === "&&" && !ok) { parse.last = one.then; continue; }
          ok = pc.order(one);
          parse.last = one.then;
        }
      } catch (error) {
        if (error.message.length > 5) throw error;
        ok = false;
        world.out(error.message === "quote" ? "Falta cerrar una comilla" : "«" + error.message + "» no está en esta práctica", "error");
      }
      return { lines: world.lines, notes: world.hints, ok };
    }
    // "@origin": sube el proyecto a un servidor y le da una copia a Luis.
    function shareProject() {
      const { yo } = people;
      for (const [name, id] of yo.repo.heads) { world.remote.set(name, id); yo.repo.remotes.set("origin/" + name, id); yo.repo.upstream.set(name, "origin/" + name); }
      yo.repo.url = REMOTE;
      const luis = people.luis = new Computer(world, { name: "Luis", email: "luis@ejemplo.com" });
      GIT.init(luis);
      world.lines = [];
      const main = world.remote.get("main");
      Object.assign(luis.repo, { url: REMOTE, known: new Set(yo.repo.known) });
      for (const [name, id] of world.remote) luis.repo.remotes.set("origin/" + name, id);
      luis.repo.heads.set("main", main);
      luis.repo.upstream.set("main", "origin/main");
      luis.force(world.commits.get(main).files);
    }
    for (const line of setup.split("\n")) if (line.trim()) run(line);
    world.lines = [];

    const names = ids => ids.map(id => world.commits.get(id).message.split("\n")[0]);
    const texts = files => Object.fromEntries([...files].sort((a, b) => byName(a[0], b[0])).map(([p, id]) => [p, world.blobs.get(id)]));
    return {
      run, people,
      // Lo que miran los tests: cómo quedó todo.
      state() {
        const { yo } = people, { repo } = yo;
        const folder = Object.fromEntries([...yo.work].sort((a, b) => byName(a[0], b[0])));
        if (!repo) return { repositorio: false, carpeta: folder };
        const { staged, unstaged, untracked, unmerged } = yo.changes(), BASE = ["Primera versión", "Agrega el total", "Explica cómo abrirla"];
        const all = yo.list(yo.headId ? [yo.headId] : []), own = all.slice(0, names(all).slice(-3).reverse().join() === BASE.join() ? -3 : undefined);
        return {
          repositorio: true, rama: repo.head.branch || null, carpeta: folder, archivos: texts(yo.headFiles),
          commits: names(yo.list(yo.headId ? [yo.headId] : [])),
          ramas: Object.fromEntries([...repo.heads].sort((a, b) => byName(a[0], b[0])).map(([n, id]) => [n, names(yo.list([id]))])),
          preparado: staged.map(s => s.path), modificado: unstaged.map(s => s.path), sinSeguir: untracked, conflictos: unmerged,
          limpio: !staged.length && !unstaged.length && !untracked.length && !unmerged.length && !repo.merging && !repo.rebase,
          uniones: yo.list(yo.headId ? [yo.headId] : []).filter(id => world.commits.get(id).parents.length > 1).length,
          // Los commits que no estaban al empezar el proyecto, y los archivos que tocó cada uno.
          ultimos: names(own), tocados: own.map(id => { const c = world.commits.get(id); return yo.compare(c.parents[0] ? world.commits.get(c.parents[0]).files : new Map(), c.files).map(s => s.path); }),
          guardados: [...yo.headFiles.keys()].sort(byName), seguimiento: Object.fromEntries(repo.upstream), pasos: [...new Set(repo.reflog.map(r => (/^checkout: moving from .* to (.*)$/.exec(r.note) || [])[1]).filter(Boolean))].reverse(),
          etiquetas: Object.fromEntries([...repo.tags].map(([n, id]) => [n, names([id])[0]])), enStash: repo.stash.length,
          servidor: Object.fromEntries([...world.remote].sort((a, b) => byName(a[0], b[0])).map(([n, id]) => [n, names(yo.list([id]))])),
          subido: Object.fromEntries([...world.remote].sort((a, b) => byName(a[0], b[0])).map(([n, id]) => [n, texts(world.commits.get(id).files)]))
        };
      },
      // Lo que hace falta para dibujar el historial.
      graph() {
        const { yo } = people, { repo } = yo;
        if (!repo) return [];
        const from = [...repo.heads.values(), ...repo.remotes.values(), ...repo.tags.values(), ...(yo.headId ? [yo.headId] : [])];
        return yo.list(from).map(id => {
          const c = world.commits.get(id), labels = [];
          for (const [n, at] of repo.heads) if (at === id) labels.push({ kind: n === repo.head.branch ? "now" : "branch", text: n });
          if (!repo.head.branch && repo.head.id === id) labels.push({ kind: "now", text: "HEAD" });
          for (const [n, at] of repo.remotes) if (at === id) labels.push({ kind: "remote", text: n });
          for (const [n, at] of repo.tags) if (at === id) labels.push({ kind: "tag", text: n });
          return { id, short: id.slice(0, 7), title: names([id])[0], parents: c.parents, author: c.author.name, labels };
        });
      }
    };
  };
})();

// Con qué empieza cada práctica. "@origin" la sube al servidor y "@luis" es lo que hace un
// compañero en su computadora.
const REPOS = {
  vacio: "",
  tienda: `git init
echo "# Tienda" > README.md
printf 'const productos = [\\n  "Pan",\\n  "Miel"\\n];\\n' > productos.js
git add .
git commit -m "Primera versión"
printf 'function total(precios) {\\n  let suma = 0;\\n  for (const p of precios) suma += p;\\n  return suma;\\n}\\n' > total.js
git add total.js
git commit -m "Agrega el total"
echo "Abre index.html en el navegador." >> README.md
git commit -am "Explica cómo abrirla"`
};
REPOS.equipo = REPOS.tienda + "\n@origin compartir";
