// 한국어 홈(/)과 영어 홈(/en) 사이 이동. 순서: ?lang= → 저장된 선택 → 브라우저 언어. 검색 로봇은 옮기지 않습니다.
(() => {
  const language = document.documentElement.lang
  const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  const pageHref = lang => (lang === 'en' ? (local ? 'en.html' : 'en') : (local ? 'index.html' : './')) + location.hash

  function preferredLanguage() {
    const requested = new URLSearchParams(location.search).get('lang')
    if (['ko', 'en'].includes(requested)) return requested
    try {
      const saved = localStorage.getItem('janas-language')
      if (['ko', 'en'].includes(saved)) return saved
    } catch {}
    return /^ko(?:-|$)/i.test(navigator.language || '') ? 'ko' : 'en'
  }

  const crawler = /bot|crawl|spider|slurp|lighthouse|google-inspectiontool/i.test(navigator.userAgent)
  if (language === 'ko' && !crawler && preferredLanguage() === 'en') {
    location.replace(pageHref('en'))
    return
  }

  document.querySelectorAll('[data-lang]').forEach(button => {
    button.addEventListener('click', () => {
      const chosen = button.dataset.lang
      try { localStorage.setItem('janas-language', chosen) } catch {}
      if (chosen !== language) {
        let next = pageHref(chosen)
        // 저장이 막힌 브라우저나 파일로 연 경우에는 ?lang=ko를 붙여 다시 영어로 넘어가지 않게 합니다.
        if (chosen === 'ko') {
          let remembered = false
          try { remembered = localStorage.getItem('janas-language') === chosen } catch {}
          if (!remembered || location.protocol === 'file:') {
            next = next.split('#')[0] + '?lang=ko' + location.hash
          }
        }
        location.href = next
      }
    })
  })

  // 파일로 직접 열면 폴더 주소가 폴더 목록을 보여 주므로, 그때만 링크 끝에 index.html을 붙입니다.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href$="/"]').forEach(link => {
      if (link.protocol === 'file:') link.setAttribute('href', link.getAttribute('href') + 'index.html')
    })
  }
})()

