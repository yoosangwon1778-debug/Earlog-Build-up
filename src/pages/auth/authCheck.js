// 로그인 · 회원가입 칸 확인 (실제 계정 확인은 서버를 붙일 때)

// 이메일 모양 확인: 비었으면 / '@'와 '.'이 없으면 안내 글, 괜찮으면 ''
export const checkEmail = (email) => {
  const value = email.trim()
  if (!value) return '이메일을 적어 주세요'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '이메일 모양이 아니에요 (예: you@example.com)'
  return ''
}
