import './style.css'

const emotions = ['喜び', '悲しみ', '興奮', '怒り', '恐怖', '驚き', '嫌悪', '平静']
let selected = null
let selectedRule = 'analogous'
let showSaveFeedback = false
let feedbackTimer = null

const app = document.getElementById('app')

// Base colors for each emotion
const emotionBaseColors = {
  '喜び': '#FFC107',
  '悲しみ': '#2196F3',
  '興奮': '#FF5722',
  '怒り': '#F44336',
  '恐怖': '#9C27B0',
  '驚き': '#E91E63',
  '嫌悪': '#4CAF50',
  '平静': '#00BCD4'
}

// Convert hex to HSL
function hexToHSL(hex) {
  let r = 0, g = 0, b = 0
  hex = hex.replace('#', '')
  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16) / 255
    g = parseInt(hex[1] + hex[1], 16) / 255
    b = parseInt(hex[2] + hex[2], 16) / 255
  } else {
    r = parseInt(hex.substring(0, 2), 16) / 255
    g = parseInt(hex.substring(2, 4), 16) / 255
    b = parseInt(hex.substring(4, 6), 16) / 255
  }
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h, s, l = (max + min) / 2
  if (max === min) {
    h = s = 0
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

// Convert HSL to hex
function hslToHex(h, s, l) {
  s /= 100
  l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = n => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

// Generate analogous 5-color palette
function generateAnalogous(baseH, s, l) {
  const offsets = [-30, -15, 0, 15, 30]
  return offsets.map(offset => {
    let newH = (baseH + offset) % 360
    if (newH < 0) newH += 360
    return hslToHex(newH, s, l)
  })
}

// Generate complementary 5-color palette
function generateComplementary(baseH, s, l) {
  const compH = (baseH + 180) % 360
  return [
    hslToHex(baseH, s, l),
    hslToHex(baseH, s, Math.min(l + 15, 100)),
    hslToHex(compH, s, l),
    hslToHex(compH, s, Math.max(l - 15, 0)),
    hslToHex(((baseH + compH) / 2) % 360, s, l)
  ]
}

// Generate triadic 5-color palette
function generateTriadic(baseH, s, l) {
  const tri1 = (baseH + 120) % 360
  const tri2 = (baseH + 240) % 360
  return [
    hslToHex(baseH, s, l),
    hslToHex(baseH, s, Math.min(l + 15, 100)),
    hslToHex(tri1, s, l),
    hslToHex(tri1, s, Math.min(l + 15, 100)),
    hslToHex(tri2, s, l)
  ]
}

function generatePalette(emotion, rule) {
  const baseHex = emotionBaseColors[emotion]
  const { h, s, l } = hexToHSL(baseHex)
  switch(rule) {
    case 'analogous':
      return generateAnalogous(h, s, l)
    case 'complementary':
      return generateComplementary(h, s, l)
    case 'triadic':
      return generateTriadic(h, s, l)
    default:
      return generateAnalogous(h, s, l)
  }
}

// Load saved palettes from localStorage
function loadSavedPalettes() {
  try {
    return JSON.parse(localStorage.getItem('savedPalettes') || '[]')
  } catch {
    return []
  }
}

// Save a palette to localStorage
function savePaletteToStorage(paletteObj) {
  const saved = loadSavedPalettes()
  saved.push(paletteObj)
  localStorage.setItem('savedPalettes', JSON.stringify(saved))
}

// Delete a saved palette by index
function deleteSavedPaletteByIndex(index) {
  const saved = loadSavedPalettes()
  saved.splice(index, 1)
  localStorage.setItem('savedPalettes', JSON.stringify(saved))
}

function render() {
  app.innerHTML = ''

  const ul = document.createElement('ul')
  ul.className = 'emotion-list'

  emotions.forEach((emotion) => {
    const li = document.createElement('li')
    li.textContent = emotion
    li.className = 'emotion-item'
    if (emotion === selected) {
      li.classList.add('active')
    }
    li.addEventListener('click', () => {
      selected = emotion
      render()
    })
    ul.appendChild(li)
  })

  app.appendChild(ul)

  if (selected) {
    // Rule selector
    const ruleContainer = document.createElement('div')
    ruleContainer.className = 'rule-selector'
    const label = document.createElement('label')
    label.textContent = '配色ルール: '
    const select = document.createElement('select')
    select.id = 'rule-select'
    const options = ['analogous', 'complementary', 'triadic']
    const optionLabels = { analogous: '類似色', complementary: '補色', triadic: 'トライアド' }
    options.forEach(opt => {
      const optionEl = document.createElement('option')
      optionEl.value = opt
      optionEl.textContent = optionLabels[opt]
      if (opt === selectedRule) optionEl.selected = true
      select.appendChild(optionEl)
    })
    select.addEventListener('change', (e) => {
      selectedRule = e.target.value
      render()
    })
    label.appendChild(select)
    ruleContainer.appendChild(label)
    app.appendChild(ruleContainer)

    // Palette
    const paletteDiv = document.createElement('div')
    paletteDiv.className = 'palette'
    const paletteColors = generatePalette(selected, selectedRule)
    paletteColors.forEach(hex => {
      const swatch = document.createElement('div')
      swatch.className = 'swatch'
      swatch.style.backgroundColor = hex
      const code = document.createElement('span')
      code.className = 'hex'
      code.textContent = hex
      swatch.appendChild(code)
      paletteDiv.appendChild(swatch)
    })
    app.appendChild(paletteDiv)

    // Save button
    const saveBtn = document.createElement('button')
    saveBtn.id = 'save-btn'
    saveBtn.className = 'save-button'
    saveBtn.textContent = '保存する'
    saveBtn.addEventListener('click', () => {
      const saveData = {
        emotion: selected,
        rule: selectedRule,
        colors: paletteColors
      }
      savePaletteToStorage(saveData)
      showSaveFeedback = true
      if (feedbackTimer) clearTimeout(feedbackTimer)
      render()
    })
    app.appendChild(saveBtn)
  }

  // Saved palettes section
  const savedPalettes = loadSavedPalettes()
  if (savedPalettes.length > 0) {
    const savedSection = document.createElement('div')
    savedSection.className = 'saved-palettes'
    const heading = document.createElement('h2')
    heading.textContent = '保存済みパレット'
    savedSection.appendChild(heading)

    savedPalettes.forEach((item, index) => {
      const savedItem = document.createElement('div')
      savedItem.className = 'saved-palette-item'

      // Info (emotion & rule)
      const info = document.createElement('div')
      info.className = 'info'
      const ruleLabels = { analogous: '類似色', complementary: '補色', triadic: 'トライアド' }
      info.textContent = `${item.emotion} / ${ruleLabels[item.rule] || item.rule}`
      savedItem.appendChild(info)

      // Color row
      const swatchRow = document.createElement('div')
      swatchRow.className = 'swatch-row'
      item.colors.forEach(color => {
        const mini = document.createElement('div')
        mini.className = 'mini-swatch'
        mini.style.backgroundColor = color
        swatchRow.appendChild(mini)
      })
      savedItem.appendChild(swatchRow)

      // Delete button
      const deleteBtn = document.createElement('button')
      deleteBtn.className = 'delete-btn'
      deleteBtn.textContent = '✕'
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation()
        deleteSavedPaletteByIndex(index)
        render()
      })
      savedItem.appendChild(deleteBtn)

      savedSection.appendChild(savedItem)
    })

    app.appendChild(savedSection)
  }

  // Save feedback message
  if (showSaveFeedback) {
    const feedback = document.createElement('div')
    feedback.className = 'save-feedback'
    feedback.textContent = '保存しました'
    app.appendChild(feedback)
    if (feedbackTimer) clearTimeout(feedbackTimer)
    feedbackTimer = setTimeout(() => {
      showSaveFeedback = false
      render()
    }, 2000)
  }
}

render()
