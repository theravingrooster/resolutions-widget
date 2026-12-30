// Variables used by Scriptable.
// icon-color: #C4843A; icon-glyph: book;
//
// Cartoon bookshelf book counter. Use the Large widget.
// Paste into Scriptable, name it Resolutions, then add a Large Scriptable widget
// and set its script to Resolutions. Tap the widget to log a book.

const GOAL = 70
const START = new Date(2027, 0, 1)
const END = new Date(2027, 5, 13)
const FILE = "resolutions-2027.json"

const INK = "#1A120C"
const WOOD = "#C4843A"
const WOOD_DARK = "#8A5424"
const WOOD_DEEP = "#5C3818"
const HIGH = "#E8B56A"
const WALL = "#F4D7A4"
const BACK = "#F8E6C4"
const PAPER = "#FFF8EC"
const STRIPE = "#FFF6E4"

const BOOKS = [
  ["#C43838", "#F0D78A"],
  ["#2C4C86", "#E8E0C8"],
  ["#E0B23C", "#8A3A2A"],
  ["#3D6B4A", "#F0D78A"],
  ["#F4E6C8", "#C43838"],
  ["#7A3048", "#E0B23C"],
  ["#D06A32", "#FFF8EC"],
  ["#3E7580", "#F0D78A"],
  ["#243056", "#C43838"],
  ["#EFE6D4", "#2C4C86"],
  ["#A84828", "#F0D78A"],
  ["#4E6A34", "#FFF8EC"],
]

function storePath() {
  const fm = FileManager.local()
  return fm.joinPath(fm.documentsDirectory(), FILE)
}

function defaultData() {
  return { books: [] }
}

function load() {
  const fm = FileManager.local()
  const path = storePath()
  if (!fm.fileExists(path)) return defaultData()
  try {
    const raw = JSON.parse(fm.readString(path))
    return { books: Array.isArray(raw.books) ? raw.books : [] }
  } catch (error) {
    return defaultData()
  }
}

function save(data) {
  FileManager.local().writeString(storePath(), JSON.stringify(data))
}

function iso(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return y + "-" + m + "-" + d
}

function dayStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function daysBetween(a, b) {
  return Math.round((dayStart(b) - dayStart(a)) / 86400000)
}

function pace(count, now) {
  const today = dayStart(now)
  const span = Math.max(1, daysBetween(START, END))
  const left = Math.max(0, GOAL - count)
  if (count >= GOAL) return "Goal reached"
  if (today < START) {
    const days = daysBetween(today, START)
    return "Starts in " + days + (days === 1 ? " day" : " days")
  }
  if (today > END) return left + " still to go after June 13"
  const remaining = Math.max(1, daysBetween(today, END))
  const perWeek = left / (remaining / 7)
  const elapsed = Math.min(span, Math.max(0, daysBetween(START, today)))
  const expected = (GOAL * elapsed) / span
  const status = count + 0.05 >= expected ? "On pace" : "Behind"
  return status + " · " + perWeek.toFixed(1) + " a week"
}

function paint(hex) {
  return new Color(hex)
}

function fillRound(ctx, x, y, w, h, hex, radius) {
  const path = new Path()
  path.addRoundedRect(new Rect(x, y, w, h), radius, radius)
  ctx.addPath(path)
  ctx.setFillColor(paint(hex))
  ctx.fillPath()
}

function strokeRound(ctx, x, y, w, h, hex, radius, weight) {
  const path = new Path()
  path.addRoundedRect(new Rect(x, y, w, h), radius, radius)
  ctx.addPath(path)
  ctx.setStrokeColor(paint(hex))
  ctx.setLineWidth(weight)
  ctx.strokePath()
}

function fillBox(ctx, x, y, w, h, hex) {
  const path = new Path()
  path.addRect(new Rect(x, y, w, h))
  ctx.addPath(path)
  ctx.setFillColor(paint(hex))
  ctx.fillPath()
}

function strokeBox(ctx, x, y, w, h, hex, weight) {
  const path = new Path()
  path.addRect(new Rect(x, y, w, h))
  ctx.addPath(path)
  ctx.setStrokeColor(paint(hex))
  ctx.setLineWidth(weight)
  ctx.strokePath()
}

function book(ctx, x, y, w, h, fill, band) {
  fillRound(ctx, x, y, w, h, fill, 2)
  if (band && h > 16) fillBox(ctx, x + 3, y + 7, Math.max(1, w - 6), 5, band)
  if (h > 10 && w > 8) fillBox(ctx, x + 3, y + 3, 3, Math.max(1, h - 6), STRIPE)
  strokeRound(ctx, x, y, w, h, INK, 2, 3)
}

function row(ctx, shelfY, x0, x1, heights, widths) {
  let x = x0
  let i = 0
  while (x + 14 < x1) {
    const w = widths[i % widths.length]
    if (x + w > x1) break
    const h = heights[i % heights.length]
    const pair = BOOKS[(i * 3) % BOOKS.length]
    book(ctx, x, shelfY - h, w, h, pair[0], pair[1])
    x += w + 3
    i += 1
  }
}

function plank(ctx, x, y, w, h) {
  fillBox(ctx, x, y, w, h, WOOD)
  fillBox(ctx, x + 3, y + 2, w - 6, 3, HIGH)
  strokeBox(ctx, x, y, w, h, INK, 3)
}

function centerText(ctx, text, x, y, w, h, size, color) {
  ctx.setFont(Font.boldSystemFont(size))
  ctx.setTextColor(paint(color))
  ctx.setTextAlignedCenter()
  ctx.drawTextInRect(String(text), new Rect(x, y, w, h))
}

function canvas(w, h) {
  const ctx = new DrawContext()
  ctx.size = new Size(w, h)
  ctx.opaque = true
  ctx.respectScreenScale = true
  fillBox(ctx, 0, 0, w, h, WALL)
  return ctx
}

function drawLarge(count) {
  const ctx = canvas(338, 354)
  fillRound(ctx, 28, 26, 282, 274, BACK, 4)
  strokeRound(ctx, 28, 26, 282, 274, INK, 4, 3)
  row(ctx, 108, 40, 298, [52, 40, 68, 36, 60, 46, 32, 56], [20, 15, 24, 17, 19, 14, 22])
  row(ctx, 286, 40, 298, [44, 58, 36, 50, 42, 62, 34], [17, 21, 14, 23, 16, 19])
  plank(ctx, 24, 108, 290, 13)
  plank(ctx, 24, 286, 290, 13)
  fillRound(ctx, 14, 16, 20, 292, WOOD_DARK, 3)
  strokeRound(ctx, 14, 16, 20, 292, INK, 3, 3)
  fillRound(ctx, 304, 16, 20, 292, WOOD_DARK, 3)
  strokeRound(ctx, 304, 16, 20, 292, INK, 3, 3)
  fillRound(ctx, 10, 6, 318, 20, WOOD, 4)
  strokeRound(ctx, 10, 6, 318, 20, INK, 4, 3)
  fillBox(ctx, 16, 10, 306, 5, HIGH)
  fillRound(ctx, 10, 296, 318, 22, WOOD_DEEP, 3)
  strokeRound(ctx, 10, 296, 318, 22, INK, 3, 3)
  fillRound(ctx, 86, 128, 166, 90, PAPER, 8)
  strokeRound(ctx, 86, 128, 166, 90, INK, 8, 4)
  centerText(ctx, count, 86, 136, 166, 58, 54, INK)
  centerText(ctx, "of 70 books", 86, 190, 166, 22, 15, INK)
  centerText(ctx, "Stretch multiple times a week", 8, 324, 322, 16, 13, INK)
  centerText(ctx, "Learn acupressure points and uses", 8, 340, 322, 14, 12, INK)
  return ctx.getImage()
}

function drawMedium(count) {
  const ctx = canvas(338, 158)
  fillRound(ctx, 26, 22, 286, 114, BACK, 3)
  strokeRound(ctx, 26, 22, 286, 114, INK, 3, 3)
  row(ctx, 124, 36, 108, [52, 40, 64, 36], [16, 20, 14])
  row(ctx, 124, 230, 304, [60, 44, 54, 38], [18, 14, 20])
  plank(ctx, 22, 124, 294, 12)
  fillRound(ctx, 12, 14, 18, 128, WOOD_DARK, 3)
  strokeRound(ctx, 12, 14, 18, 128, INK, 3, 3)
  fillRound(ctx, 308, 14, 18, 128, WOOD_DARK, 3)
  strokeRound(ctx, 308, 14, 18, 128, INK, 3, 3)
  fillRound(ctx, 8, 6, 322, 18, WOOD, 3)
  strokeRound(ctx, 8, 6, 322, 18, INK, 3, 3)
  fillBox(ctx, 14, 9, 310, 4, HIGH)
  fillRound(ctx, 8, 132, 322, 20, WOOD_DEEP, 3)
  strokeRound(ctx, 8, 132, 322, 20, INK, 3, 3)
  fillRound(ctx, 112, 32, 114, 86, PAPER, 7)
  strokeRound(ctx, 112, 32, 114, 86, INK, 7, 4)
  centerText(ctx, count, 112, 38, 114, 52, 44, INK)
  centerText(ctx, "of 70", 112, 88, 114, 20, 14, INK)
  return ctx.getImage()
}

function drawSmall(count) {
  const ctx = canvas(158, 158)
  fillRound(ctx, 22, 20, 114, 118, BACK, 3)
  strokeRound(ctx, 22, 20, 114, 118, INK, 3, 3)
  row(ctx, 58, 30, 128, [28, 22, 34], [14, 12, 16])
  plank(ctx, 18, 58, 122, 10)
  fillRound(ctx, 10, 12, 14, 134, WOOD_DARK, 2)
  strokeRound(ctx, 10, 12, 14, 134, INK, 2, 3)
  fillRound(ctx, 134, 12, 14, 134, WOOD_DARK, 2)
  strokeRound(ctx, 134, 12, 14, 134, INK, 2, 3)
  fillRound(ctx, 6, 6, 146, 14, WOOD, 3)
  strokeRound(ctx, 6, 6, 146, 14, INK, 3, 3)
  fillRound(ctx, 6, 136, 146, 16, WOOD_DEEP, 2)
  strokeRound(ctx, 6, 136, 146, 16, INK, 2, 3)
  fillRound(ctx, 32, 74, 94, 56, PAPER, 6)
  strokeRound(ctx, 32, 74, 94, 56, INK, 6, 3)
  centerText(ctx, count, 32, 76, 94, 34, 30, INK)
  centerText(ctx, "of 70", 32, 106, 94, 16, 12, INK)
  return ctx.getImage()
}

function drawWidgetImage(family, count) {
  if (family === "small") return drawSmall(count)
  if (family === "medium") return drawMedium(count)
  return drawLarge(count)
}

function buildAccessory(data, family) {
  const widget = new ListWidget()
  if (family === "accessoryInline") {
    widget.addText(data.books.length + " of " + GOAL + " books")
    return widget
  }
  const number = widget.addText(String(data.books.length))
  number.font = Font.boldSystemFont(22)
  number.centerAlignText()
  const label = widget.addText("of " + GOAL)
  label.font = Font.systemFont(11)
  label.centerAlignText()
  return widget
}

function buildWidget(data, family) {
  const kind = family || config.widgetFamily || "large"
  if (String(kind).indexOf("accessory") === 0) return buildAccessory(data, kind)
  const widget = new ListWidget()
  widget.backgroundImage = drawWidgetImage(kind, data.books.length)
  widget.setPadding(0, 0, 0, 0)
  widget.addSpacer()
  widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000)
  widget.url = URLScheme.forRunningScript()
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

async function notify(title, message) {
  const alert = new Alert()
  alert.title = title
  if (message) alert.message = message
  alert.addAction("OK")
  await alert.present()
}

async function logBook(data) {
  const alert = new Alert()
  alert.title = "Log a finished book"
  alert.addTextField("Title")
  alert.addAction("Log")
  alert.addCancelAction("Cancel")
  if ((await alert.present()) !== 0) return
  const title = alert.textFieldValue(0).trim() || "Untitled"
  data.books.push({ id: String(Date.now()), title: title, date: iso(new Date()) })
  save(data)
}

async function removeBook(data) {
  let page = 0
  const pageSize = 5
  while (true) {
    const books = data.books.slice().reverse()
    if (!books.length) {
      await notify("No books logged")
      return
    }
    const pages = Math.ceil(books.length / pageSize)
    if (page > pages - 1) page = pages - 1
    const slice = books.slice(page * pageSize, page * pageSize + pageSize)
    const alert = new Alert()
    alert.title = "Remove a book"
    alert.message = books.length + " of " + GOAL
    slice.forEach(function (bookItem) {
      alert.addDestructiveAction(bookItem.title)
    })
    const extra = []
    if (page < pages - 1) extra.push("older")
    if (page > 0) extra.push("newer")
    extra.forEach(function (key) {
      alert.addAction(key === "older" ? "Older" : "Newer")
    })
    alert.addCancelAction("Done")
    const choice = await alert.presentSheet()
    if (choice < 0) return
    if (choice < slice.length) {
      const id = slice[choice].id
      data.books = data.books.filter(function (bookItem) {
        return bookItem.id !== id
      })
      save(data)
      continue
    }
    const which = extra[choice - slice.length]
    if (!which) return
    page += which === "older" ? 1 : -1
  }
}

async function preview(data) {
  const alert = new Alert()
  alert.title = "Preview"
  alert.addAction("Small")
  alert.addAction("Medium")
  alert.addAction("Large")
  alert.addCancelAction("Back")
  const choice = await alert.presentSheet()
  if (choice < 0 || choice > 2) return
  const families = ["small", "medium", "large"]
  const widget = buildWidget(data, families[choice])
  if (choice === 0) await widget.presentSmall()
  if (choice === 1) await widget.presentMedium()
  if (choice === 2) await widget.presentLarge()
}

async function runApp() {
  while (true) {
    const data = load()
    const last = data.books.length ? data.books[data.books.length - 1].title : "Nothing logged yet"
    const alert = new Alert()
    alert.title = data.books.length + " of " + GOAL
    alert.message = pace(data.books.length, new Date()) + "\n" + last
    alert.addAction("Log a book")
    alert.addAction("Remove a book")
    alert.addAction("Preview widget")
    alert.addDestructiveAction("Reset count")
    alert.addCancelAction("Done")
    const choice = await alert.presentSheet()
    if (choice < 0) return
    if (choice === 0) await logBook(data)
    if (choice === 1) await removeBook(data)
    if (choice === 2) await preview(data)
    if (choice === 3) {
      const confirm = new Alert()
      confirm.title = "Reset the book count?"
      confirm.addDestructiveAction("Reset")
      confirm.addCancelAction("Cancel")
      if ((await confirm.present()) === 0) save(defaultData())
    }
  }
}

try {
  const data = load()
  if (config.runsInWidget) {
    Script.setWidget(buildWidget(data))
  } else {
    await runApp()
  }
} catch (error) {
  if (config.runsInWidget) Script.setWidget(errorWidget(error))
  else await notify("Something went wrong", String(error))
}

Script.complete()
