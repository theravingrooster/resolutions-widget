// Variables used by Scriptable.
// icon-color: #FFFFFF; icon-glyph: book;
//
// Book counter — white on black, large serif number.
//
// 1. Install Scriptable (free) from the App Store.
// 2. Tap +, paste this whole file, name the script Resolutions.
// 3. Home Screen: long-press, tap +, search Scriptable, pick Large.
// 4. Long-press the new widget → Edit Widget → Script: Resolutions.
// Tap the widget to log a book. The tile can take a few minutes to catch up.

const GOAL = 70
const START = new Date(2027, 0, 1)
const END = new Date(2027, 5, 13)
const FILE = "resolutions-2027.json"
const WHITE = new Color("#FFFFFF")
const DIM = new Color("#FFFFFF", 0.72)
const TRACK = new Color("#FFFFFF", 0.22)

const NOTES = ["Stretch multiple times a week", "Learn acupressure points and uses"]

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
  return status + "  ·  " + perWeek.toFixed(1) + " a week"
}

function face(size, weight) {
  if (weight === "bold") return new Font("Georgia-Bold", size)
  if (weight === "italic") return new Font("Georgia-Italic", size)
  return new Font("Georgia", size)
}

function style(text, size, weight, color, lines) {
  text.font = face(size, weight)
  text.textColor = color
  text.lineLimit = lines
  text.minimumScaleFactor = 0.75
  return text
}

function bookFrieze(width, height) {
  const ctx = new DrawContext()
  ctx.size = new Size(width, height)
  ctx.opaque = false
  ctx.respectScreenScale = true
  ctx.setStrokeColor(WHITE)
  ctx.setLineWidth(1.2)

  const specs = [
    { w: 10, h: 14 },
    { w: 8, h: 19 },
    { w: 12, h: 16 },
    { w: 9, h: 21 },
    { w: 13, h: 15 },
    { w: 8, h: 18 },
    { w: 11, h: 13 },
  ]
  const gap = 5
  let total = -gap
  specs.forEach(function (spec) {
    total += spec.w + gap
  })
  let x = Math.round((width - total) / 2)
  const base = height - 1
  specs.forEach(function (spec) {
    const y = base - spec.h
    const outline = new Path()
    outline.addRoundedRect(new Rect(x + 0.5, y + 0.5, spec.w, spec.h), 1, 1)
    ctx.addPath(outline)
    ctx.strokePath()
    const spine = new Path()
    spine.move(new Point(x + 2.6, y + 1.5))
    spine.addLine(new Point(x + 2.6, y + spec.h - 1))
    ctx.addPath(spine)
    ctx.strokePath()
    x += spec.w + gap
  })
  return ctx.getImage()
}

function ruleImage(width) {
  const height = 12
  const ctx = new DrawContext()
  ctx.size = new Size(width, height)
  ctx.opaque = false
  ctx.respectScreenScale = true
  ctx.setStrokeColor(WHITE)
  ctx.setFillColor(WHITE)
  ctx.setLineWidth(0.8)
  const mid = width / 2
  const y = height / 2
  const left = new Path()
  left.move(new Point(0, y))
  left.addLine(new Point(mid - 12, y))
  ctx.addPath(left)
  ctx.strokePath()
  const right = new Path()
  right.move(new Point(mid + 12, y))
  right.addLine(new Point(width, y))
  ctx.addPath(right)
  ctx.strokePath()
  const diamond = new Path()
  diamond.move(new Point(mid, 1.5))
  diamond.addLine(new Point(mid + 5.5, y))
  diamond.addLine(new Point(mid, height - 1.5))
  diamond.addLine(new Point(mid - 5.5, y))
  diamond.closeSubpath()
  ctx.addPath(diamond)
  ctx.fillPath()
  return ctx.getImage()
}

function barImage(fraction, width) {
  const h = 8
  const ctx = new DrawContext()
  ctx.size = new Size(width, h)
  ctx.opaque = false
  ctx.respectScreenScale = true
  const track = new Path()
  track.addRoundedRect(new Rect(0, 0, width, h), h / 2, h / 2)
  ctx.addPath(track)
  ctx.setFillColor(TRACK)
  ctx.fillPath()
  const fw = Math.round(width * Math.max(0, Math.min(1, fraction)))
  if (fw > 1) {
    const fill = new Path()
    fill.addRoundedRect(new Rect(0, 0, Math.max(fw, 4), h), h / 2, h / 2)
    ctx.addPath(fill)
    ctx.setFillColor(WHITE)
    ctx.fillPath()
  }
  return ctx.getImage()
}

function addFrieze(widget, width, height) {
  const image = widget.addImage(bookFrieze(width, height))
  image.imageSize = new Size(width, height)
  image.centerAlignImage()
}

function addRule(widget, width) {
  const image = widget.addImage(ruleImage(width))
  image.imageSize = new Size(width, 12)
  image.centerAlignImage()
}

function addBar(widget, fraction, width) {
  const image = widget.addImage(barImage(fraction, width))
  image.imageSize = new Size(width, 5)
  image.centerAlignImage()
}

function addNotes(widget, size, center) {
  NOTES.forEach(function (note) {
    const line = style(widget.addText("—  " + note), size, "italic", WHITE, 2)
    if (center) line.centerAlignText()
  })
}

function fillSmall(widget, data) {
  addFrieze(widget, 120, 22)
  widget.addSpacer(6)
  const number = style(widget.addText(String(data.books.length)), 68, "bold", WHITE, 1)
  number.centerAlignText()
  number.minimumScaleFactor = 0.9
  const of = style(widget.addText("of " + GOAL), 18, "italic", WHITE, 1)
  of.centerAlignText()
}

function fillMedium(widget, data) {
  addFrieze(widget, 300, 20)
  widget.addSpacer(6)
  const row = widget.addStack()
  row.layoutHorizontally()
  row.centerAlignContent()

  const left = row.addStack()
  left.layoutVertically()
  left.size = new Size(112, 0)
  const number = style(left.addText(String(data.books.length)), 62, "bold", WHITE, 1)
  number.centerAlignText()
  number.minimumScaleFactor = 0.9
  const of = style(left.addText("of " + GOAL), 16, "italic", WHITE, 1)
  of.centerAlignText()

  row.addSpacer(10)
  const right = row.addStack()
  right.layoutVertically()
  addNotes(right, 16, false)
  right.addSpacer(4)
  style(right.addText(pace(data.books.length, new Date())), 14, "italic", DIM, 2)
}

function fillLarge(widget, data) {
  const now = new Date()
  const width = 290
  addFrieze(widget, width, 24)
  widget.addSpacer(8)
  const number = style(widget.addText(String(data.books.length)), 104, "bold", WHITE, 1)
  number.centerAlignText()
  number.minimumScaleFactor = 0.85
  const of = style(widget.addText("of " + GOAL), 22, "italic", WHITE, 1)
  of.centerAlignText()
  widget.addSpacer(2)
  const goal = style(widget.addText("Read 70 books by June 13th"), 18, "italic", WHITE, 2)
  goal.centerAlignText()
  widget.addSpacer(8)
  addBar(widget, data.books.length / GOAL, width)
  widget.addSpacer(6)
  const paceLine = style(widget.addText(pace(data.books.length, now)), 16, "italic", WHITE, 2)
  paceLine.centerAlignText()
  if (data.books.length) {
    const last = style(widget.addText(data.books[data.books.length - 1].title), 16, "italic", DIM, 2)
    last.centerAlignText()
  }
  widget.addSpacer(10)
  addRule(widget, width)
  widget.addSpacer(8)
  addNotes(widget, 18, true)
}

function buildAccessory(data, family) {
  const widget = new ListWidget()
  if (family === "accessoryCircular") {
    const number = widget.addText(String(data.books.length))
    number.font = face(24, "bold")
    number.centerAlignText()
    const label = widget.addText("of " + GOAL)
    label.font = face(10, "italic")
    label.centerAlignText()
    return widget
  }
  if (family === "accessoryInline") {
    widget.addText(data.books.length + " of " + GOAL + " books")
    return widget
  }
  const number = style(widget.addText(data.books.length + " of " + GOAL), 16, "bold", Color.white(), 1)
  number.centerAlignText()
  const line = style(widget.addText("Read 70 books by June 13th"), 13, "italic", Color.white(), 1)
  line.centerAlignText()
  return widget
}

function buildWidget(data, family) {
  const kind = family || config.widgetFamily || "medium"
  if (String(kind).indexOf("accessory") === 0) return buildAccessory(data, kind)

  const widget = new ListWidget()
  widget.backgroundColor = new Color("#000000")
  widget.setPadding(kind === "small" ? 12 : 14, 16, 12, 16)

  if (kind === "small") fillSmall(widget, data)
  else if (kind === "medium") fillMedium(widget, data)
  else fillLarge(widget, data)

  widget.addSpacer()
  widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000)
  widget.url = URLScheme.forRunningScript()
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
    slice.forEach(function (book) {
      alert.addDestructiveAction(book.title)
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
      data.books = data.books.filter(function (book) {
        return book.id !== id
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
  if (config.runsInWidget) {
    const widget = new ListWidget()
    widget.backgroundColor = new Color("#000000")
    const text = widget.addText(String(error))
    text.font = Font.systemFont(12)
    text.textColor = Color.red()
    Script.setWidget(widget)
  } else {
    await notify("Something went wrong", String(error))
  }
}

Script.complete()
