import './game.css'
export const metadata = {title:'나의 다음 계절 · 인생게임'}
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="ko"><body>{children}</body></html>
}