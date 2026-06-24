import './style.css'

const emotions = ['喜び', '悲しみ', '興奮', '怒り', '恐怖', '驚き', '嫌悪', '平静']
let selected = null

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

// Generate analogous 5-color palette based on emotion
function generatePalette(emotion) {
  const baseHex = emotionBaseColors[emotion]
  const { h, s, l } = hexToHSL(baseHex)
  const offsets = [-30, -15, 0, 15, 30]
  return offsets.map(offset => {
    let newH = (h + offset) % 360
    if (newH < 0) newH += 360
    return hslToHex(newH, s, l)
  })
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
    const paletteDiv = document.createElement('div')
    paletteDiv.className = 'palette'
    const paletteColors = generatePalette(selected)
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
  }
}

render()
