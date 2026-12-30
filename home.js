// 홈·게임 페이지 공용 동작: 게임 화면으로 내려가기, 맨 위로, 이미지 확대 창.
// 2026-12-29부터 게임마다 페이지가 따로 있어, 예전의 # 화면 전환은 없습니다(옛 # 주소 연결은 locale.js).
(() => {
  const find = selector => document.querySelector(selector)

  // ‘게임 화면 살펴보기’ 버튼(BlockOlock·Tilo Mahjong): aria-controls에 적힌 화면 묶음으로 내려갑니다. 주소에 #을 남기지 않습니다.
  const peek = find('#peek')
  peek?.addEventListener('click', () => {
    const shots = document.getElementById(peek.getAttribute('aria-controls'))
    shots.scrollIntoView({ block: 'start' })
    shots.querySelector('button').focus({ preventScroll: true })
  })

  // 맨 위로: 주소에 #을 남기지 않고 올라갑니다.
  find('.bottom a').addEventListener('click', event => {
    event.preventDefault()
    find('nav [aria-current]').focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  })

  // 이미지 확대 창(게임 페이지에만 있음): 누른 그림과 같은 묶음을 한 줄로 놓고 좌우로 넘깁니다.
  const viewer = find('#viewer')
  const slides = viewer?.querySelector('.slides')
  if (!slides) return
  const count = viewer.querySelector('.count')
  const prev = viewer.querySelector('.prev')
  const next = viewer.querySelector('.next')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let images = []
  let current = 0
  let settle = 0

  // 확대용 원본을 불러옵니다. 원본이 준비되기 전에는 화면에 있던 미리보기를 유지합니다.
  function loadFull(image, priority) {
    if (!image) return
    if (image.ready) {
      if (priority === 'high') image.file.fetchPriority = priority
      return image.ready
    }
    const file = image.file
    file.fetchPriority = priority
    file.src = image.full
    image.ready = file.decode().then(() => {
      image.preview.replaceWith(file)
      return true
    }).catch(() => {
      image.ready = null
      return false
    })
    return image.ready
  }

  // 지금 그림의 번호·화살표를 맞추고, 원본을 먼저 받은 뒤 앞뒤 원본을 이어서 받습니다(데이터 절약 모드면 앞뒤는 받지 않음).
  function show(index) {
    current = Math.max(0, Math.min(images.length - 1, index))
    const image = images[current]
    loadFull(image, 'high').then(loaded => {
      if (!loaded || !viewer.open || images[current] !== image || navigator.connection?.saveData) return
      loadFull(images[current + 1], 'low')
      loadFull(images[current - 1], 'low')
    })
    count.textContent = `${current + 1} / ${images.length}`
    viewer.setAttribute('aria-label', image.file.alt)
    prev.disabled = current === 0
    next.disabled = current === images.length - 1
  }

  // 화살표 버튼·키보드로 한 장씩 이동
  function step(amount) {
    show(current + amount)
    slides.scrollTo({ left: current * slides.clientWidth, behavior: calm.matches ? 'instant' : 'smooth' })
  }

  for (const group of document.querySelectorAll('.film, .pieces')) {
    const buttons = [...group.querySelectorAll('button')]
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      images = buttons.map(item => {
        const thumb = item.querySelector('img')
        const preview = new Image()
        const file = new Image()
        preview.alt = file.alt = thumb.alt
        preview.src = thumb.currentSrc || thumb.src
        preview.style.width = item.closest('.pieces') ? 'min(90vw, 66.4dvh)' : 'min(90vw, 38.2dvh)'
        preview.style.objectFit = 'contain'
        return { preview, file, full: item.dataset.full || thumb.src }
      })
      slides.replaceChildren(...images.map(image => {
        const slide = document.createElement('div')
        slide.className = 'slide'
        slide.append(image.preview)
        return slide
      }))
      viewer.showModal()
      show(index)
      slides.scrollTo({ left: index * slides.clientWidth, behavior: 'instant' })
    }))
  }

  // 손가락·트랙패드로 밀면 멈춘 뒤의 위치로 번호를 맞춥니다.
  slides.addEventListener('scroll', () => {
    clearTimeout(settle)
    settle = setTimeout(() => {
      if (viewer.open) show(Math.round(slides.scrollLeft / slides.clientWidth))
    }, 90)
  }, { passive: true })
  prev.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  document.addEventListener('keydown', event => {
    if (!viewer.open || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    step(event.key === 'ArrowLeft' ? -1 : 1)
  })
  // 창 크기나 휴대폰 방향이 바뀌어도 보던 그림에 머뭅니다.
  window.addEventListener('resize', () => {
    if (viewer.open) slides.scrollTo({ left: current * slides.clientWidth, behavior: 'instant' })
  })
  // 닫기 버튼이나 그림 바깥을 누르면 닫습니다.
  viewer.addEventListener('click', event => {
    if (!event.target.closest('.slide img, .step, .count')) viewer.close()
  })
})()
