import './style.css'

const emotions = ['喜び', '悲しみ', '興奮', '怒り', '恐怖', '驚き', '嫌悪', '平静']
let selected = null

const app = document.getElementById('app')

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
}

render()
