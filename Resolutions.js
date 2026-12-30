// Variables used by Scriptable.
// icon-color: #C4A15A; icon-glyph: book;
//
// Book counter — iPhone Home Screen widget
//
// 1. Install Scriptable (free) from the App Store.
// 2. Tap +, paste this whole file, name the script Resolutions.
// 3. Home Screen: long-press, tap +, search Scriptable, pick Medium or Large.
// 4. Long-press the new widget → Edit Widget → Script: Resolutions.
// Tap the widget to log a book. The tile can take a few minutes to catch up.

const GOAL = 70
const START = new Date(2027, 0, 1)
const END = new Date(2027, 5, 13)
const FILE = "resolutions-2027.json"

const INK = new Color("#f4efe6")
const MUTED = new Color("#a39888")
const FAINT = new Color("#6f675c")
const TRACK = new Color("#3a342c")
const BRASS = new Color("#e0b15a")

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
  return status + " · " + perWeek.toFixed(1) + "/week"
}

function contentWidth(family) {
  if (family === "small") return 118
  if (family === "extraLarge") return 520
  return 280
}

function barImage(fraction, width) {
  const h = 12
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
    ctx.setFillColor(BRASS)
    ctx.fillPath()
  }
  return ctx.getImage()
}

function style(text, size, weight, color, lines) {
  text.font =
    weight === "bold" ? Font.boldSystemFont(size) : weight === "medium" ? Font.mediumSystemFont(size) : Font.systemFont(size)
  text.textColor = color
  text.lineLimit = lines
  text.minimumScaleFactor = 0.7
  return text
}

function addBar(widget, fraction, width) {
  const image = widget.addImage(barImage(fraction, width))
  image.imageSize = new Size(width, 6)
  image.leftAlignImage()
}

function addNotes(widget, size) {
  NOTES.forEach(function (note) {
    style(widget.addText("·  " + note), size, "regular", MUTED, 2)
  })
}

function fillSmall(widget, data) {
  style(widget.addText("BOOKS"), 11, "medium", BRASS, 1)
  widget.addSpacer(4)
  style(widget.addText(String(data.books.length)), 36, "bold", INK, 1)
  style(widget.addText("of " + GOAL), 13, "regular", MUTED, 1)
  widget.addSpacer(6)
  style(widget.addText(pace(data.books.length, new Date())), 11, "regular", FAINT, 2)
}

function fillMedium(widget, data) {
  const row = widget.addStack()
  row.layoutHorizontally()
  row.centerAlignContent()
  style(row.addText(String(data.books.length)), 32, "bold", INK, 1)
  row.addSpacer(8)
  const col = row.addStack()
  col.layoutVertically()
  style(col.addText("of " + GOAL + " books"), 13, "medium", INK, 1)
  style(col.addText(pace(data.books.length, new Date())), 11, "regular", MUTED, 1)
  widget.addSpacer(8)
  addBar(widget, data.books.length / GOAL, contentWidth("medium"))
  widget.addSpacer(10)
  addNotes(widget, 12)
}

function fillLarge(widget, data) {
  const now = new Date()
  style(widget.addText("Read 70 books by June 13th"), 13, "medium", BRASS, 1)
  widget.addSpacer(2)
  style(widget.addText(String(data.books.length)), 52, "bold", INK, 1)
  style(widget.addText("of " + GOAL), 16, "regular", MUTED, 1)
  widget.addSpacer(6)
  addBar(widget, data.books.length / GOAL, contentWidth("large"))
  widget.addSpacer(4)
  style(widget.addText(pace(data.books.length, now)), 13, "regular", MUTED, 1)
  if (data.books.length) {
    style(widget.addText(data.books[data.books.length - 1].title), 13, "regular", FAINT, 1)
  }
  widget.addSpacer(16)
  addNotes(widget, 15)
}

function buildAccessory(data, family) {
  const widget = new ListWidget()
  if (family === "accessoryCircular") {
    const number = widget.addText(String(data.books.length))
    number.font = Font.boldSystemFont(22)
    number.centerAlignText()
    const label = widget.addText("books")
    label.font = Font.systemFont(10)
    label.centerAlignText()
    return widget
  }
  if (family === "accessoryInline") {
    widget.addText(data.books.length + "/" + GOAL + " books")
    return widget
  }
  style(widget.addText(data.books.length + " of " + GOAL + " books"), 14, "medium", Color.white(), 1)
  style(widget.addText(pace(data.books.length, new Date())), 12, "regular", Color.white(), 1)
  return widget
}

function buildWidget(data, family) {
  const kind = family || config.widgetFamily || "medium"
  if (String(kind).indexOf("accessory") === 0) return buildAccessory(data, kind)

  const widget = new ListWidget()
  const gradient = new LinearGradient()
  gradient.colors = [new Color("#221f1b"), new Color("#141311")]
  gradient.locations = [0, 1]
  widget.backgroundGradient = gradient
  widget.setPadding(kind === "medium" ? 12 : 16, 16, 14, 16)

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
    const text = widget.addText(String(error))
    text.font = Font.systemFont(12)
    text.textColor = Color.red()
    Script.setWidget(widget)
  } else {
    await notify("Something went wrong", String(error))
  }
}

Script.complete()
