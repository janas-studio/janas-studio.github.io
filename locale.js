// 한국어·영어 페이지 사이 이동과, 옛 # 주소(/#glee 등)를 새 게임 페이지로 넘기는 일을 합니다.
// 언어 순서: ?lang= → 저장된 선택 → 브라우저 언어. 검색 로봇은 언어를 바꾸지 않습니다.
(() => {
  const html = document.documentElement
  const language = html.lang
  const page = html.dataset.page // 홈은 빈 값, 게임 페이지는 폴더 이름(glee, blockolock)
  const root = html.dataset.root // 이 페이지에서 사이트 맨 위까지의 상대 경로
  const isFile = location.protocol === 'file:'
  const local = isFile || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)

  // 같은 페이지의 언어별 주소. 로컬 서버는 /en을 en.html로 바꿔 주지 않아 파일 이름을 씁니다.
  function pageHref(lang, target = page) {
    const index = isFile ? 'index.html' : ''
    if (target) return root + target + '/' + (lang === 'en' ? 'en/' : '') + index
    return root + (lang === 'en' ? (local ? 'en.html' : 'en') : index)
  }

  // ?lang= 없이 열었을 때 쓰일 언어(저장된 선택 → 브라우저 언어)
  function usualLanguage() {
    try {
      const saved = localStorage.getItem('janas-language')
      if (['ko', 'en'].includes(saved)) return saved
    } catch {}
    return /^ko(?:-|$)/i.test(navigator.language || '') ? 'ko' : 'en'
  }
  const requested = new URLSearchParams(location.search).get('lang')
  const preferred = ['ko', 'en'].includes(requested) ? requested : usualLanguage()

  const crawler = /bot|crawl|spider|slurp|lighthouse|google-inspectiontool/i.test(navigator.userAgent)
  const goEnglish = language === 'ko' && !crawler && preferred === 'en'

  // 예전 홈은 한 페이지였습니다. 옛 # 주소 → [게임 페이지, 그 안의 위치]
  const oldAnchors = {
    '#glee': ['glee', ''], '#games': ['glee', ''], '#gallery': ['glee', '#gallery'],
    '#screens': ['glee', '#screens'], '#track': ['glee', '#track'], '#artworks': ['glee', '#artworks'],
    '#legal-link': ['glee', '#legal-link'], '#block': ['blockolock', ''], '#block-shots': ['blockolock', '#block-shots']
  }
  function openOldAnchor() {
    const old = page ? null : oldAnchors[location.hash]
    if (!old) return false
    const lang = goEnglish ? 'en' : language
    const query = lang === 'ko' && requested === 'ko' ? '?lang=ko' : ''
    location.replace(pageHref(lang, old[0]) + query + old[1])
    return true
  }

  if (openOldAnchor()) return
  if (goEnglish) {
    location.replace(pageHref('en') + location.hash)
    return
  }
  if (!page) {
    window.addEventListener('hashchange', openOldAnchor)
    // 옛 첫 화면 주소 #studio는 홈과 같으므로 주소에서만 지웁니다.
    if (location.hash === '#studio') history.replaceState(null, '', location.pathname + location.search)
  }

  document.querySelectorAll('[data-lang]').forEach(button => {
    button.addEventListener('click', () => {
      const chosen = button.dataset.lang
      try { localStorage.setItem('janas-language', chosen) } catch {}
      if (chosen === language) return
      // 저장이 막힌 브라우저에서는 ?lang=ko를 붙여 다시 영어로 넘어가지 않게 합니다.
      const query = chosen === 'ko' && (isFile || usualLanguage() !== 'ko') ? '?lang=ko' : ''
      location.href = pageHref(chosen) + query + location.hash
    })
  })

  // 홈·게임 페이지로 가는 링크 손질
  document.querySelectorAll('.brand, nav a, .opening .cta, .print').forEach(link => {
    let href = link.getAttribute('href')
    // 로컬에서만: /en 대신 en.html
    if (local) href = href.replace(/(^|\/)en$/, '$1en.html')
    // ?lang=ko로 잠깐 한국어를 보는 중이면 다음 페이지도 한국어로 이어 줍니다.
    if (language === 'ko' && !crawler && usualLanguage() === 'en') href += '?lang=ko'
    link.setAttribute('href', href)
  })

  // 파일로 직접 열면 폴더 주소가 폴더 목록을 보여 주므로, 그때만 링크의 폴더 뒤에 index.html을 붙입니다.
  if (isFile) {
    document.querySelectorAll('a').forEach(link => {
      const href = link.getAttribute('href')
      if (link.protocol === 'file:') link.setAttribute('href', href.replace(/\/(?=$|\?)/, '/index.html'))
    })
  }
})()
