// Small offline dictionary — mirrors the approach in translator1.html,
// keyed by language code pairs so new phrases/languages are just more
// entries, not more code.
const dictionary = {
  "en-GB": {
    "hi-IN": {
      "hello": "नमस्ते",
      "good morning": "सुप्रभात",
      "how are you": "आप कैसे हैं",
      "thank you": "धन्यवाद",
    },
  },
  "hi-IN": {
    "en-GB": {
      "नमस्ते": "hello",
      "सुप्रभात": "good morning",
      "आप कैसे हैं": "how are you",
      "धन्यवाद": "thank you",
    },
  },
}

const fromText = document.getElementById("fromText")
const toText = document.getElementById("toText")
const fselect = document.getElementById("fselect")
const sselect = document.getElementById("sselect")
const transfer = document.getElementById("transfer")
const speakerFrom = document.getElementById("speakerFrom")
const speakerTo = document.getElementById("speakerTo")
const copyFrom = document.getElementById("copyFrom")
const copyTo = document.getElementById("copyTo")

function translate() {
  const from = fselect.value
  const to = sselect.value
  const input = fromText.value.trim().toLowerCase()

  const translated = dictionary[from]?.[to]?.[input]
  toText.value = translated || "Translation not available offline."
}

function speak(text, lang) {
  if (!text || !("speechSynthesis" in window)) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  speechSynthesis.speak(utterance)
}

function copy(text) {
  if (!text) return
  navigator.clipboard.writeText(text)
}

transfer.addEventListener("click", translate)
speakerFrom.addEventListener("click", () => speak(fromText.value, fselect.value))
speakerTo.addEventListener("click", () => speak(toText.value, sselect.value))
copyFrom.addEventListener("click", () => copy(fromText.value))
copyTo.addEventListener("click", () => copy(toText.value))
