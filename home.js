// 홈·게임 페이지 공용 동작: 게임 화면으로 내려가기, 맨 위로, 이미지 확대 창.
// 2026-12-29부터 게임마다 페이지가 따로 있어, 예전의 # 화면 전환은 없습니다(옛 # 주소 연결은 locale.js).
(() => {
  const find = selector => document.querySelector(selector)

  // BlockOlock 페이지의 ‘게임 화면 살펴보기’ 버튼(다른 페이지에는 없음)
  find('#peek')?.addEventListener('click', () => {
    find('#block-shots').scrollIntoView({ block: 'start' })
    find('#block-shots button').focus({ preventScroll: true })
  })

  // 맨 위로: 주소에 #을 남기지 않고 올라갑니다.
  find('.bottom a').addEventListener('click', event => {
    event.preventDefault()
    find('nav [aria-current]').focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  })

  // 이미지 확대 창은 게임 페이지에만 있습니다.
  const viewer = find('#viewer')
  if (!viewer) return
  const viewerImage = viewer.querySelector('img')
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
})()
