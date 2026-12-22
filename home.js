// 홈 화면 전환: 주소의 #studio·#glee·#block에 따라 화면 하나만 보여 줍니다. 이미지 확대 창도 여기서 엽니다.
(() => {
  const find = selector => document.querySelector(selector)
  const studio = find('#studio')
  const games = find('#games')
  const pages = document.querySelectorAll('nav a')
  const gameViews = games.querySelectorAll('.gameContent')
  const studioTitle = document.title
  const viewer = find('#viewer')
  const viewerImage = viewer.querySelector('img')

  // 예전 한 페이지 홈의 주소(#games·#screens·#gallery 등)로 들어와도 맞는 화면을 엽니다.
  const views = new Map([
    ['#glee', '#glee'], ['#games', '#glee'], ['#gallery', '#glee'],
    ['#screens', '#glee'], ['#track', '#glee'], ['#artworks', '#glee'],
    ['#legal-link', '#glee'], ['#block', '#block'], ['#block-shots', '#block']
  ])
  const anchors = new Set(['#screens', '#gallery', '#track', '#artworks', '#legal-link', '#block-shots', '#contact'])

  function showPage(focus = false) {
    const hash = location.hash
    const view = views.get(hash) || '#studio'
    const isStudio = view === '#studio'
    if (viewer.open) viewer.close()
    studio.hidden = !isStudio
    games.hidden = isStudio
    for (const game of gameViews) game.hidden = '#' + game.id !== view
    for (const link of pages) {
      if (link.hash === view) link.setAttribute('aria-current', 'page')
      else link.removeAttribute('aria-current')
    }
    document.title = isStudio ? studioTitle : find(view).getAttribute('aria-label') + ' · JANAS Studio'
    if (focus) (isStudio ? studio : games).focus({ preventScroll: true })
    if (anchors.has(hash)) find(hash).scrollIntoView({ block: 'start', behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }

  for (const link of document.querySelectorAll('nav a, .brand, .opening .cta, .print')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button !== 0) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      showPage(true)
    })
  }

  find('#peek').addEventListener('click', () => {
    find('#block-shots').scrollIntoView({ block: 'start' })
    find('#block-shots button').focus({ preventScroll: true })
  })
  find('.bottom a').addEventListener('click', event => {
    event.preventDefault()
    find('nav [aria-current]').focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  })

  for (const button of document.querySelectorAll('.film button, .pieces button')) {
    button.addEventListener('click', () => {
      const thumb = button.querySelector('img')
      viewerImage.src = button.dataset.full || thumb.src
      viewerImage.alt = thumb.alt
      viewer.setAttribute('aria-label', thumb.alt)
      viewer.showModal()
    })
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer || event.target === find('.close')) viewer.close()
  })

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
  window.addEventListener('hashchange', () => showPage())
  showPage()
  const first = location.hash
  if (first) window.addEventListener('load', () => requestAnimationFrame(() => {
    if (location.hash === first) showPage()
  }), { once: true })
})()

