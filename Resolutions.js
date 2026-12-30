// Variables used by Scriptable.
// icon-color: #C4843A; icon-glyph: book;
//
// Static bookshelf widget. Horizontal (medium) size.
// Paste into Scriptable, name it Resolutions, add a Medium Scriptable widget,
// and set the script to Resolutions.

const INK = "#1A120C"
const WOOD = "#A86B3C"
const WOOD_DARK = "#6B4224"
const HIGH = "#E8C07A"
const WALL = "#E7C48A"
const BACK = "#F6E2BC"
const PAPER = "#FFF8EC"

const LINES = [
  "Read 70 books by June 13th",
  "Stretch until neck, back, and legs no longer tight",
  "Learn acupressure points and uses",
]

const SPINES = [
  "#C43838", "#E0B23C", "#2C4C86", "#3D6B4A",
  "#F4E6C8", "#D06A32", "#7A3048", "#3E7580",
  "#EFE6D4", "#A84828", "#4E6A34", "#C45A78",
]

function paint(hex) {
  return new Color(hex)
}

function fillBox(ctx, x, y, w, h, hex) {
  const p = new Path()
  p.addRect(new Rect(x, y, w, h))
  ctx.addPath(p)
  ctx.setFillColor(paint(hex))
  ctx.fillPath()
}

function strokeBox(ctx, x, y, w, h, hex, weight) {
  const p = new Path()
  p.addRect(new Rect(x, y, w, h))
  ctx.addPath(p)
  ctx.setStrokeColor(paint(hex))
  ctx.setLineWidth(weight)
  ctx.strokePath()
}

function book(ctx, x, y, w, h, fill) {
  fillBox(ctx, x, y, w, h, fill)
  fillBox(ctx, x + 2, y + 2, 2, Math.max(1, h - 4), "#FFF6E4")
  strokeBox(ctx, x, y, w, h, INK, 2)
}

function shelfRow(ctx, shelfY, x0, x1) {
  let x = x0
  let i = 0
  const heights = [36, 28, 44, 32, 40, 24]
  const widths = [14, 18, 12, 16, 20, 13]
  while (x + 12 < x1) {
    const w = widths[i % widths.length]
    if (x + w > x1) break
    const h = heights[i % heights.length]
    book(ctx, x, shelfY - h, w, h, SPINES[i % SPINES.length])
    x += w + 3
    i += 1
  }
}

function drawLarge() {
  const W = 338
  const H = 354
  const ctx = new DrawContext()
  ctx.size = new Size(W, H)
  ctx.opaque = true
  ctx.respectScreenScale = true

  fillBox(ctx, 0, 0, W, H, WALL)
  fillBox(ctx, 18, 18, W - 36, H - 70, BACK)
  strokeBox(ctx, 18, 18, W - 36, H - 70, INK, 3)

  shelfRow(ctx, 92, 28, W - 28)
  shelfRow(ctx, 168, 28, W - 28)
  shelfRow(ctx, 270, 28, W - 28)

  fillBox(ctx, 16, 92, W - 32, 12, WOOD)
  fillBox(ctx, 18, 94, W - 36, 3, HIGH)
  strokeBox(ctx, 16, 92, W - 32, 12, INK, 2)

  fillBox(ctx, 16, 168, W - 32, 12, WOOD)
  fillBox(ctx, 18, 170, W - 36, 3, HIGH)
  strokeBox(ctx, 16, 168, W - 32, 12, INK, 2)

  fillBox(ctx, 16, 270, W - 32, 12, WOOD)
  fillBox(ctx, 18, 272, W - 36, 3, HIGH)
  strokeBox(ctx, 16, 270, W - 32, 12, INK, 2)

  fillBox(ctx, 8, 8, 16, H - 50, WOOD_DARK)
  strokeBox(ctx, 8, 8, 16, H - 50, INK, 3)
  fillBox(ctx, W - 24, 8, 16, H - 50, WOOD_DARK)
  strokeBox(ctx, W - 24, 8, 16, H - 50, INK, 3)
  fillBox(ctx, 6, 6, W - 12, 16, WOOD)
  strokeBox(ctx, 6, 6, W - 12, 16, INK, 3)
  fillBox(ctx, 6, H - 58, W - 12, 16, WOOD_DARK)
  strokeBox(ctx, 6, H - 58, W - 12, 16, INK, 3)

  fillBox(ctx, 36, 108, W - 72, 148, PAPER)
  strokeBox(ctx, 36, 108, W - 72, 148, INK, 3)

  ctx.setFont(Font.boldSystemFont(15))
  ctx.setTextColor(paint(INK))
  ctx.setTextAlignedLeft()
  let y = 118
  for (let i = 0; i < LINES.length; i++) {
    ctx.drawTextInRect("•  " + LINES[i], new Rect(46, y, W - 92, 42))
    y += 44
  }

  return ctx.getImage()
}

function drawMedium() {
  const W = 338
  const H = 158
  const ctx = new DrawContext()
  ctx.size = new Size(W, H)
  ctx.opaque = true
  ctx.respectScreenScale = true

  fillBox(ctx, 0, 0, W, H, WALL)
  fillBox(ctx, 14, 12, W - 28, H - 24, BACK)
  strokeBox(ctx, 14, 12, W - 28, H - 24, INK, 3)
  shelfRow(ctx, 130, 24, W - 24)
  fillBox(ctx, 12, 130, W - 24, 10, WOOD)
  strokeBox(ctx, 12, 130, W - 24, 10, INK, 2)
  fillBox(ctx, 6, 6, 12, H - 12, WOOD_DARK)
  fillBox(ctx, W - 18, 6, 12, H - 12, WOOD_DARK)
  fillBox(ctx, 4, 4, W - 8, 12, WOOD)
  strokeBox(ctx, 4, 4, W - 8, 12, INK, 2)

  fillBox(ctx, 24, 20, W - 48, 108, PAPER)
  strokeBox(ctx, 24, 20, W - 48, 108, INK, 3)
  ctx.setFont(Font.boldSystemFont(14))
  ctx.setTextColor(paint(INK))
  ctx.setTextAlignedLeft()
  let y = 26
  for (let i = 0; i < LINES.length; i++) {
    ctx.drawTextInRect("•  " + LINES[i], new Rect(32, y, W - 64, 32))
    y += 32
  }
  return ctx.getImage()
}

function drawSmall() {
  const W = 158
  const H = 158
  const ctx = new DrawContext()
  ctx.size = new Size(W, H)
  ctx.opaque = true
  ctx.respectScreenScale = true

  fillBox(ctx, 0, 0, W, H, WALL)
  fillBox(ctx, 10, 10, W - 20, H - 20, BACK)
  strokeBox(ctx, 10, 10, W - 20, H - 20, INK, 3)
  shelfRow(ctx, 48, 16, W - 16)
  fillBox(ctx, 8, 48, W - 16, 8, WOOD)
  strokeBox(ctx, 8, 48, W - 16, 8, INK, 2)
  fillBox(ctx, 4, 4, 10, H - 8, WOOD_DARK)
  fillBox(ctx, W - 14, 4, 10, H - 8, WOOD_DARK)
  fillBox(ctx, 2, 2, W - 4, 10, WOOD)

  fillBox(ctx, 16, 62, W - 32, 86, PAPER)
  strokeBox(ctx, 16, 62, W - 32, 86, INK, 2)
  ctx.setFont(Font.boldSystemFont(11))
  ctx.setTextColor(paint(INK))
  ctx.setTextAlignedLeft()
  let y = 68
  for (let i = 0; i < LINES.length; i++) {
    ctx.drawTextInRect("•  " + LINES[i], new Rect(20, y, W - 40, 26))
    y += 26
  }
  return ctx.getImage()
}

function buildWidget(family) {
  const kind = family || config.widgetFamily || "medium"
  const widget = new ListWidget()
  if (kind === "small") widget.backgroundImage = drawSmall()
  else if (kind === "large") widget.backgroundImage = drawLarge()
  else widget.backgroundImage = drawMedium()
  widget.setPadding(0, 0, 0, 0)
  widget.addSpacer()
  widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000)
  return widget
}

function errorWidget(message) {
  const widget = new ListWidget()
  widget.backgroundColor = paint(PAPER)
  const text = widget.addText(String(message))
  text.font = Font.systemFont(12)
  text.textColor = paint(INK)
  return widget
}

try {
  if (config.runsInWidget) {
    Script.setWidget(buildWidget())
  } else {
    const w = buildWidget("medium")
    await w.presentMedium()
  }
} catch (error) {
  if (config.runsInWidget) Script.setWidget(errorWidget(error))
  else {
    const a = new Alert()
    a.title = "Error"
    a.message = String(error)
    a.addAction("OK")
    await a.present()
  }
}

Script.complete()
