// Variables used by Scriptable.
// icon-color: #C4A15A; icon-glyph: book;
//
// Resolutions — iPhone Home Screen widget
//
// 1. Install Scriptable (free) from the App Store.
// 2. Tap + , paste this whole file, name the script Resolutions.
// 3. Home Screen: long-press, tap +, search Scriptable, pick Large.
// 4. Long-press the new widget → Edit Widget → Script: Resolutions.
// Tap the widget to log books, stretch, and points.
// The tile can take a few minutes to catch up after you edit.

const GOAL = 70
const START = new Date(2027, 0, 1)
const END = new Date(2027, 5, 13)
const FILE = "resolutions-2027.json"

const INK = new Color("#f4efe6")
const MUTED = new Color("#a39888")
const FAINT = new Color("#6f675c")
const TRACK = new Color("#3a342c")
const BRASS = new Color("#e0b15a")

const POINTS = [
  {
    id: "gb20",
    code: "GB20",
    name: "Fengchi",
    where: "Base of the skull, in the hollows on either side of the neck muscles.",
    use: "Neck stiffness and headache at the back of the head.",
    how: "Press slightly up with both thumbs, 30–60 seconds.",
  },
  {
    id: "gb21",
    code: "GB21",
    name: "Jianjing",
    where: "Top of the shoulder, midway from the neck to the outer shoulder tip.",
    use: "Neck and shoulder tightness.",
    how: "Press down with the opposite hand. Skip this one in pregnancy.",
  },
  {
    id: "bl10",
    code: "BL10",
    name: "Tianzhu",
    where: "Back of the neck, about a thumb-width either side of the spine, at the hairline.",
    use: "Neck pain and a heavy upper back.",
    how: "Press inward and slightly up.",
  },
  {
    id: "gv14",
    code: "GV14",
    name: "Dazhui",
    where: "Midline, in the dip just below the big bone at the base of the neck (C7).",
    use: "Upper-back stiffness and a rigid neck.",
    how: "Press straight in. Don’t force the neck.",
  },
  {
    id: "bl23",
    code: "BL23",
    name: "Shenshu",
    where: "Low back, about two finger-widths either side of the spine, around waist level.",
    use: "Low-back ache and a cold, tired back.",
    how: "Press, or lie on two tennis balls. Stop if pain shoots down a leg.",
  },
  {
    id: "bl40",
    code: "BL40",
    name: "Weizhong",
    where: "Middle of the crease behind the knee.",
    use: "Low back and heavy, tight legs.",
    how: "Press while seated, knee slightly bent. Go easy over veins or a sore knee.",
  },
  {
    id: "gb34",
    code: "GB34",
    name: "Yanglingquan",
    where: "Outer lower leg, in the hollow just in front of and below the bony knob under the knee.",
    use: "Tendon tightness in the legs, hips, and sides.",
    how: "Press toward the bone, 30–60 seconds.",
  },
  {
    id: "st36",
    code: "ST36",
    name: "Zusanli",
    where: "Outer shin, four finger-widths below the kneecap and one finger-width out from the shin bone.",
    use: "Heavy legs, stamina, digestion.",
    how: "Firm circles, 30–60 seconds.",
  },
  {
    id: "sp6",
    code: "SP6",
    name: "Sanyinjiao",
    where: "Inner leg, four finger-widths above the high point of the inner ankle, just behind the shin.",
    use: "Lower-leg tightness, sleep, digestion.",
    how: "Press beside the bone. Skip this one in pregnancy.",
  },
  {
    id: "lv3",
    code: "LV3",
    name: "Taichong",
    where: "Top of the foot, in the hollow between the first and second long bones.",
    use: "Stress and tension that won’t let go.",
    how: "Press toward the sole. It is often tender.",
  },
  {
    id: "li4",
    code: "LI4",
    name: "Hegu",
    where: "Web between thumb and index finger, at the high point of the muscle.",
    use: "Head, face, and neck aches.",
    how: "Press toward the index finger bone. Skip this one in pregnancy.",
  },
  {
    id: "pc6",
    code: "PC6",
    name: "Neiguan",
    where: "Inner forearm, three finger-widths up from the wrist crease, between the tendons.",
    use: "Nausea, a tight chest, a racing mind. Same spot as motion-sickness bands.",
    how: "Press between the tendons for a minute or two.",
  },
]

function storePath() {
  const fm = FileManager.local()
  return fm.joinPath(fm.documentsDirectory(), FILE)
}

function defaultData() {
  return {
    books: [],
    zones: { neck: "tight", back: "tight", legs: "tight" },
    stretchDates: [],
    learned: [],
  }
}

function load() {
  const fm = FileManager.local()
  const path = storePath()
  if (!fm.fileExists(path)) return defaultData()
  try {
    const raw = JSON.parse(fm.readString(path))
    const base = defaultData()
    return {
      books: Array.isArray(raw.books) ? raw.books : [],
      zones: Object.assign(base.zones, raw.zones || {}),
      stretchDates: Array.isArray(raw.stretchDates) ? raw.stretchDates : [],
      learned: Array.isArray(raw.learned) ? raw.learned : [],
    }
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

function shiftIso(value, days) {
  const parts = value.split("-").map(Number)
  const date = new Date(parts[0], parts[1] - 1, parts[2])
  date.setDate(date.getDate() + days)
  return iso(date)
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

function streak(dates, today) {
  const have = {}
  dates.forEach(function (d) {
    have[d] = true
  })
  let cursor = today
  if (!have[cursor]) {
    cursor = shiftIso(cursor, -1)
    if (!have[cursor]) return 0
  }
  let n = 0
  while (have[cursor] && n < 400) {
    n += 1
    cursor = shiftIso(cursor, -1)
  }
  return n
}

function cycleZone(value) {
  if (value === "tight") return "loosening"
  if (value === "loosening") return "clear"
  return "tight"
}

function zoneLine(zones) {
  if (zones.neck === "clear" && zones.back === "clear" && zones.legs === "clear") {
    return "Neck, back, and legs are clear"
  }
  return "Neck " + zones.neck + " · Back " + zones.back + " · Legs " + zones.legs
}

function nextPoint(data) {
  for (let i = 0; i < POINTS.length; i++) {
    if (data.learned.indexOf(POINTS[i].id) === -1) return POINTS[i]
  }
  return null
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
  text.font = weight === "bold" ? Font.boldSystemFont(size) : weight === "medium" ? Font.mediumSystemFont(size) : Font.systemFont(size)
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

function fillSmall(widget, data) {
  style(widget.addText("2027"), 11, "medium", MUTED, 1)
  widget.addSpacer(6)
  style(widget.addText(String(data.books.length)), 34, "bold", INK, 1)
  style(widget.addText("of " + GOAL + " books"), 12, "regular", MUTED, 1)
  widget.addSpacer(8)
  style(widget.addText(zoneLine(data.zones)), 11, "regular", INK, 3)
  widget.addSpacer(6)
  const point = nextPoint(data)
  style(widget.addText(data.learned.length + "/" + POINTS.length + " points"), 11, "medium", BRASS, 1)
  if (point) style(widget.addText(point.code + " next"), 11, "regular", FAINT, 1)
}

function fillMedium(widget, data) {
  const point = nextPoint(data)
  style(widget.addText("Read 70 books by June 13th"), 13, "medium", INK, 2)
  style(widget.addText(data.books.length + " of " + GOAL + " · " + pace(data.books.length, new Date())), 11, "regular", MUTED, 1)
  widget.addSpacer(8)
  style(widget.addText("Stretch until neck, back, and legs no longer tight"), 13, "medium", INK, 2)
  style(widget.addText(zoneLine(data.zones)), 11, "regular", MUTED, 2)
  widget.addSpacer(8)
  style(widget.addText("Learn acupressure points and uses"), 13, "medium", INK, 2)
  style(
    widget.addText(data.learned.length + " of " + POINTS.length + (point ? " · " + point.code + " next" : " · done")),
    11,
    "regular",
    MUTED,
    1
  )
}

function fillLarge(widget, data) {
  const now = new Date()
  const today = iso(now)
  const days = streak(data.stretchDates, today)
  const point = nextPoint(data)
  const width = contentWidth("large")

  style(widget.addText("2027"), 12, "medium", BRASS, 1)
  widget.addSpacer(8)

  style(widget.addText(String(data.books.length)), 36, "bold", INK, 1)
  style(widget.addText("Read 70 books by June 13th"), 16, "medium", INK, 2)
  widget.addSpacer(4)
  addBar(widget, data.books.length / GOAL, width)
  widget.addSpacer(4)
  style(widget.addText(pace(data.books.length, now)), 12, "regular", MUTED, 1)
  if (data.books.length) {
    style(widget.addText(data.books[data.books.length - 1].title), 12, "regular", FAINT, 1)
  }

  widget.addSpacer(12)
  style(widget.addText("Stretch until neck, back, and legs no longer tight"), 15, "medium", INK, 2)
  style(widget.addText(zoneLine(data.zones)), 13, "regular", MUTED, 2)
  style(
    widget.addText(data.stretchDates.indexOf(today) !== -1 ? "Stretched today · " + days + " day streak" : days + " day streak"),
    12,
    "regular",
    FAINT,
    1
  )

  widget.addSpacer(12)
  style(widget.addText("Learn acupressure points and uses"), 15, "medium", INK, 2)
  style(widget.addText(data.learned.length + " of " + POINTS.length + " learned"), 13, "regular", MUTED, 1)
  style(widget.addText(point ? "Next · " + point.code + " " + point.name : "All twelve marked learned"), 12, "regular", BRASS, 2)
}

function buildAccessory(data, family) {
  const widget = new ListWidget()
  const point = nextPoint(data)
  if (family === "accessoryInline") {
    widget.addText(data.books.length + "/" + GOAL + " books · " + data.learned.length + "/" + POINTS.length + " points")
    return widget
  }
  if (family === "accessoryCircular") {
    const number = widget.addText(String(data.books.length))
    number.font = Font.boldSystemFont(22)
    number.centerAlignText()
    const label = widget.addText("books")
    label.font = Font.systemFont(10)
    label.centerAlignText()
    return widget
  }
  style(widget.addText(data.books.length + "/" + GOAL + " books · " + pace(data.books.length, new Date())), 13, "medium", Color.white(), 1)
  style(widget.addText(zoneLine(data.zones)), 12, "regular", Color.white(), 1)
  style(
    widget.addText(point ? data.learned.length + "/" + POINTS.length + " · " + point.code : "Points done"),
    12,
    "regular",
    Color.white(),
    1
  )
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
  widget.setPadding(kind === "medium" ? 12 : 14, 14, 12, 14)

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
    alert.message = books.length + " logged"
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

async function stretchMenu(data) {
  while (true) {
    const today = iso(new Date())
    const did = data.stretchDates.indexOf(today) !== -1
    const alert = new Alert()
    alert.title = "Stretch"
    alert.message =
      zoneLine(data.zones) +
      "\n\nTap a place: tight → loosening → clear.\n" +
      (did ? "Stretched today" : "Not marked today") +
      " · " +
      streak(data.stretchDates, today) +
      " day streak"
    alert.addAction("Neck")
    alert.addAction("Back")
    alert.addAction("Legs")
    alert.addAction(did ? "Undo today" : "Stretched today")
    alert.addCancelAction("Done")
    const choice = await alert.presentSheet()
    if (choice < 0) return
    if (choice === 0) data.zones.neck = cycleZone(data.zones.neck)
    if (choice === 1) data.zones.back = cycleZone(data.zones.back)
    if (choice === 2) data.zones.legs = cycleZone(data.zones.legs)
    if (choice === 3) {
      if (did) {
        data.stretchDates = data.stretchDates.filter(function (d) {
          return d !== today
        })
      } else data.stretchDates.push(today)
    }
    save(data)
  }
}

async function studyPoints(data) {
  let index = 0
  while (index >= 0 && index < POINTS.length) {
    const point = POINTS[index]
    const learned = data.learned.indexOf(point.id) !== -1
    const alert = new Alert()
    alert.title = point.code + " · " + point.name
    alert.message = point.where + "\n\n" + point.use + "\n\n" + point.how + "\n\n" + (index + 1) + " of " + POINTS.length
    alert.addAction(learned ? "Mark not yet" : "Mark learned")
    alert.addAction("Next")
    alert.addAction("Previous")
    alert.addCancelAction("Done")
    const choice = await alert.presentSheet()
    if (choice < 0) return
    if (choice === 0) {
      if (learned) {
        data.learned = data.learned.filter(function (id) {
          return id !== point.id
        })
      } else data.learned.push(point.id)
      save(data)
    } else if (choice === 1) index = Math.min(POINTS.length - 1, index + 1)
    else if (choice === 2) index = Math.max(0, index - 1)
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

async function more(data) {
  const alert = new Alert()
  alert.title = "More"
  alert.addAction("Preview widget")
  alert.addDestructiveAction("Reset everything")
  alert.addCancelAction("Back")
  const choice = await alert.presentSheet()
  if (choice === 0) await preview(data)
  if (choice === 1) {
    const confirm = new Alert()
    confirm.title = "Reset all progress?"
    confirm.message = "Books, stretch, and points on this iPhone will be cleared."
    confirm.addDestructiveAction("Reset")
    confirm.addCancelAction("Cancel")
    if ((await confirm.present()) === 0) save(defaultData())
  }
}

function summary(data) {
  const today = iso(new Date())
  const point = nextPoint(data)
  return (
    data.books.length +
    " of 70 books\n" +
    pace(data.books.length, new Date()) +
    "\n\n" +
    zoneLine(data.zones) +
    "\n" +
    streak(data.stretchDates, today) +
    " day streak\n\n" +
    data.learned.length +
    " of " +
    POINTS.length +
    " points" +
    (point ? "\nNext " + point.code + " " + point.name : "")
  )
}

async function runApp() {
  while (true) {
    const data = load()
    const alert = new Alert()
    alert.title = "Resolutions"
    alert.message = summary(data)
    alert.addAction("Log a book")
    alert.addAction("Remove a book")
    alert.addAction("Stretch")
    alert.addAction("Acupressure")
    alert.addAction("More")
    alert.addCancelAction("Done")
    const choice = await alert.presentSheet()
    if (choice < 0) return
    if (choice === 0) await logBook(data)
    if (choice === 1) await removeBook(data)
    if (choice === 2) await stretchMenu(data)
    if (choice === 3) await studyPoints(data)
    if (choice === 4) await more(data)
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
