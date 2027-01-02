// Regenerates data.blood from ReIcon's published SVGs (https://reicon.dev, MIT).
//
//   bun pkg/design/icons/generate.mjs
//
// pkg/ui has no SVG path primitive, so each icon is flattened and triangulated here, once, and
// drawn as native antialiased triangles at run time. The app itself never needs Bun or the network.
// To add an icon, add a row to ICONS and run this again; an icon that uses strokes or transforms
// stops the run instead of coming out wrong.
import Tess2 from "tess2@1.0.0"
import { gunzipSync } from "node:zlib"

const SOURCE = "https://registry.npmjs.org/reicon-sprite/-/reicon-sprite-1.0.0.tgz"
// Curves are sampled finely, then thinned to the fewest points that stray at most SLACK, in 24ths
// of the icon. D3D12 draws at most 4096 triangles a window, so every icon has to stay small.
const TOLERANCE = 0.01
const SLACK = 0.09

const ICONS = {
  Home: "home", Search: "search4", Bell: "bell", ChevronDown: "angle-down", ChevronRight: "angle-right",
  Check: "check", Close: "x", Plus: "plus", Minus: "minus", Send: "send", Paperclip: "paperclip",
  Microphone: "mic3", Sun: "sun", Moon: "moon", User: "user", Users: "users3", Chat: "chat-round",
  Message: "message-dots", Folder: "folder", Document: "file-text", Code: "code-square",
  Terminal: "terminal-square", Sparkle: "sparkles", Wand: "star-shine", Star: "star", Refresh: "refresh",
  Copy: "copy", Trash: "trash3", Edit: "pen", More: "more-h", Menu: "menu", Sidebar: "sidebar",
  Info: "info-circle", Warning: "alert-triangle", Alert: "alert-circle", CheckCircle: "check-circle",
  Clock: "clock", Book: "book-open", Globe: "globe", Link: "link", Eye: "eye",
  Bolt: "bolt", Play: "play", Stop: "stop-circle", Branch: "branch-up", Cpu: "cpu", Command: "command",
  Grid: "widget2", Palette: "palette", Lock: "lock", Archive: "archive", Settings: "gear", Image: "gallery",
  ArrowUp: "arrow-up", ArrowRight: "arrow-right", Download: "download", Logout: "logout", Inbox: "inbox",
  Bulb: "bulb", Layers: "layers", Bookmark: "bookmark",
}

function untar(bytes) {
  const files = {}
  for (let at = 0; at + 512 <= bytes.length && bytes[at]; ) {
    const text = (from, len) => new TextDecoder().decode(bytes.subarray(at + from, at + from + len)).replace(/\0.*$/s, "")
    const size = parseInt(text(124, 12), 8)
    files[text(0, 100)] = bytes.subarray(at + 512, at + 512 + size)
    at += 512 + Math.ceil(size / 512) * 512
  }
  return files
}

function symbols(svg) {
  const out = {}
  for (const m of svg.matchAll(/<symbol id="reicon-([^"]+)" viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/symbol>/g)) {
    if (m[2] === "0 0 24 24") out[m[1].replace(/-filled$/, "")] = m[3]
  }
  return out
}

// An SVG elliptical arc as cubic segments.
function arc(x1, y1, rx, ry, deg, large, sweep, x2, y2) {
  if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]]
  const phi = (deg * Math.PI) / 180, c = Math.cos(phi), s = Math.sin(phi)
  const px = (c * (x1 - x2) + s * (y1 - y2)) / 2, py = (-s * (x1 - x2) + c * (y1 - y2)) / 2
  const k = Math.max(1, Math.sqrt((px / rx) ** 2 + (py / ry) ** 2))
  rx = Math.abs(rx) * k; ry = Math.abs(ry) * k
  const n = Math.max(0, (rx * ry) ** 2 - (rx * py) ** 2 - (ry * px) ** 2)
  const q = (large === sweep ? -1 : 1) * Math.sqrt(n / ((rx * py) ** 2 + (ry * px) ** 2))
  const cx0 = (q * rx * py) / ry, cy0 = (-q * ry * px) / rx
  const cx = c * cx0 - s * cy0 + (x1 + x2) / 2, cy = s * cx0 + c * cy0 + (y1 + y2) / 2
  const a0 = Math.atan2((py - cy0) / ry, (px - cx0) / rx)
  let da = Math.atan2((-py - cy0) / ry, (-px - cx0) / rx) - a0
  if (sweep && da < 0) da += 2 * Math.PI
  if (!sweep && da > 0) da -= 2 * Math.PI
  const parts = Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-9), d = da / parts, t = (4 / 3) * Math.tan(d / 4)
  const at = (ex, ey) => [cx + c * rx * ex - s * ry * ey, cy + s * rx * ex + c * ry * ey]
  return Array.from({ length: parts }, (_, i) => {
    const a = a0 + i * d, b = a + d
    return [
      ...at(Math.cos(a) - t * Math.sin(a), Math.sin(a) + t * Math.cos(a)),
      ...at(Math.cos(b) + t * Math.sin(b), Math.sin(b) - t * Math.cos(b)),
      ...at(Math.cos(b), Math.sin(b)),
    ]
  })
}

function flatten(d) {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)
  const contours = []
  let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0, hx = 0, hy = 0, last = "", pts = []
  const num = () => parseFloat(tokens[i++])
  const close = () => { if (pts.length > 2) contours.push(pts); pts = [] }
  const line = (nx, ny) => { x = nx; y = ny; pts.push([x, y]) }
  const cubic = (ax, ay, bx, by, ex, ey) => {
    const dev = Math.max(Math.hypot(x - 2 * ax + bx, y - 2 * ay + by), Math.hypot(ax - 2 * bx + ex, ay - 2 * by + ey))
    const n = Math.max(1, Math.ceil(Math.sqrt((0.75 * dev) / TOLERANCE)))
    const x0 = x, y0 = y
    for (let k = 1; k <= n; k++) {
      const t = k / n, u = 1 - t
      line(u ** 3 * x0 + 3 * u * u * t * ax + 3 * u * t * t * bx + t ** 3 * ex, u ** 3 * y0 + 3 * u * u * t * ay + 3 * u * t * t * by + t ** 3 * ey)
    }
    hx = bx; hy = by
  }
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) cmd = tokens[i++]
    const up = cmd.toUpperCase(), rel = cmd !== up, ox = rel ? x : 0, oy = rel ? y : 0
    if (up === "M") { close(); line(ox + num(), oy + num()); sx = x; sy = y; cmd = rel ? "l" : "L" }
    else if (up === "L") line(ox + num(), oy + num())
    else if (up === "H") line(ox + num(), y)
    else if (up === "V") line(x, oy + num())
    else if (up === "C") cubic(ox + num(), oy + num(), ox + num(), oy + num(), ox + num(), oy + num())
    else if (up === "S") {
      const c = /[CS]/.test(last)
      cubic(c ? 2 * x - hx : x, c ? 2 * y - hy : y, ox + num(), oy + num(), ox + num(), oy + num())
    } else if (up === "A") {
      const [rx, ry, deg, large, sweep] = [num(), num(), num(), num(), num()]
      for (const c of arc(x, y, rx, ry, deg, large, sweep, ox + num(), oy + num())) cubic(...c)
    } else if (up === "Z") { close(); x = sx; y = sy }
    else throw new Error(`path command ${cmd}`)
    last = up
  }
  close()
  return contours
}

function thin(points) {
  const keep = (from, to) => {
    const [ax, ay] = points[from], [bx, by] = points[to % points.length]
    const len = Math.hypot(bx - ax, by - ay)
    let worst = SLACK, at = -1
    for (let k = from + 1; k < to; k++) {
      const [px, py] = points[k]
      const off = len ? Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len : Math.hypot(px - ax, py - ay)
      if (off > worst) { worst = off; at = k }
    }
    return at < 0 ? [points[from]] : [...keep(from, at), ...keep(at, to)]
  }
  return keep(0, points.length)
}

const circle = (cx, cy, r) => `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`
function box(x, y, w, h, r) {
  const a = (ex, ey) => `A${r} ${r} 0 0 1 ${ex} ${ey}`
  return `M${x + r} ${y}H${x + w - r}${a(x + w, y + r)}V${y + h - r}${a(x + w - r, y + h)}H${x + r}${a(x, y + h - r)}V${y + r}${a(x + r, y)}Z`
}

function run(contours, winding, element) {
  return Tess2.tesselate({
    contours: contours.map((c) => c.flat()), windingRule: winding, elementType: element, polySize: 3, vertexSize: 2,
  })
}

function triangulate(body, name) {
  // A clip to the whole 24 by 24 canvas clips nothing.
  body = body.replace(/<defs>[\s\S]*?<\/defs>/g, "")
  if (/ (stroke|transform|opacity|mask)="/.test(body)) throw new Error(`${name}: strokes and transforms are not supported`)
  const merged = []
  for (const [, tag, raw] of body.matchAll(/<(path|circle|rect|ellipse|polygon|polyline|line)\b([^>]*)>/g)) {
    const attr = Object.fromEntries([...raw.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]))
    const n = (k) => parseFloat(attr[k] ?? 0)
    const d = tag === "path" ? attr.d
      : tag === "circle" ? circle(n("cx"), n("cy"), n("r"))
      : tag === "rect" ? box(n("x"), n("y"), n("width"), n("height"), n("rx"))
      : null
    if (!d) throw new Error(`${name}: <${tag}> is not supported`)
    const rule = attr["fill-rule"] === "evenodd" ? Tess2.WINDING_ODD : Tess2.WINDING_NONZERO
    const b = run(flatten(d), rule, Tess2.BOUNDARY_CONTOURS)
    for (let k = 0; k < b.elements.length; k += 2) {
      const from = b.elements[k], count = b.elements[k + 1]
      merged.push(thin(Array.from({ length: count }, (_, j) => [b.vertices[2 * (from + j)], b.vertices[2 * (from + j) + 1]])))
    }
  }
  // One union of every path, so overlapping parts never blend twice while an icon fades.
  const t = run(merged, Tess2.WINDING_NONZERO, Tess2.CONNECTED_POLYGONS)
  let out = ""
  for (let k = 0; k < t.elements.length; k += 6) {
    // Edges two triangles share are drawn hard, the outline's are antialiased (ui.engine.TRI_SHARP_*).
    const shared = [0, 1, 2].reduce((bits, e) => bits | (t.elements[k + 3 + e] >= 0 ? 1 << e : 0), 0)
    out += String.fromCharCode(63 + shared)
    for (let e = 0; e < 3; e++) {
      const at = t.elements[k + e] * 2
      for (const v of [t.vertices[at], t.vertices[at + 1]]) {
        const q = Math.min(4095, Math.max(0, Math.round((v / 24) * 4096)))
        out += String.fromCharCode(63 + (q >> 6), 63 + (q & 63))
      }
    }
  }
  return out
}

const files = untar(gunzipSync(new Uint8Array(await (await fetch(SOURCE)).arrayBuffer())))
const read = (f) => symbols(new TextDecoder().decode(files[`package/${f}.svg`]))
const outline = read("outline"), filled = read("filled")

const names = Object.keys(ICONS), counts = []
const mesh = (set, n) => {
  if (!set[ICONS[n]]) throw new Error(`${ICONS[n]} is not in ReIcon`)
  const m = triangulate(set[ICONS[n]], ICONS[n])
  counts.push([m.length / 13, n])
  return m
}
const table = (fn, set) => `priv fn ${fn}(icon: design.Icon) -> view str {\n    match icon {\n${names.map((n) => `        .${n} => r#"${mesh(set, n)}"#`).join("\n")}\n    }\n}\n`
const source = `// Generated by generate.mjs from ReIcon 1.0.0 (https://reicon.dev, MIT). Do not edit.
namespace design

/// Every ReIcon glyph the app uses. Each has an outline and a filled drawing; [[icon]] picks by theme.
@derive(Copy, Eq, Show)
pub enum Icon {
${names.map((n) => `    /// \`${ICONS[n]}\``+`\n    ${n}`).join("\n")}
}

pub const ICON_COUNT: u64 = ${names.length}

/// The icon at \`i\` in declaration order, for galleries. Wraps past the end.
pub fn Icon.at(i: u64) -> design.Icon {
    match i % ICON_COUNT {
${names.slice(0, -1).map((n, i) => `        ${i} => .${n}`).join("\n")}
        _ => .${names.at(-1)}
    }
}

/// An icon's triangles, 13 bytes each: which edges are shared, then three points as 12-bit
/// fractions of the icon's box. Every byte is offset by 63.
fn icon_mesh(icon: design.Icon, filled: bool) -> view str {
    if filled { filled_mesh(icon) } else { outline_mesh(icon) }
}

${table("outline_mesh", outline)}
${table("filled_mesh", filled)}`
await Bun.write(new URL("data.blood", import.meta.url), source)
counts.sort((a, b) => b[0] - a[0])
console.log(`${names.length} icons, ${Math.round(source.length / 1024)} KB, ${(counts.reduce((s, c) => s + c[0], 0) / counts.length).toFixed(0)} triangles each; most: ${counts.slice(0, 6).map((c) => c.join(" ")).join(", ")}`)
