import type { ReactNode } from "react"
import Brand from "./brand"
import { Appearance } from "./courses/reactjs/notebook"
import "./theme.css"

export const metadata = { title: "DeepPrep" }

const initTheme = `try {
  const theme = localStorage.getItem("deepprep:theme")
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme
} catch {}`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initTheme }} /></head>
      <body>
        <header><div className="bar"><Brand /><Appearance /></div></header>
        {children}
      </body>
    </html>
  )
}
