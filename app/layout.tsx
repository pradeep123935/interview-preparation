import type { ReactNode } from "react"
import Link from "next/link"
import Brand from "./brand"
import { Appearance } from "./controls"
import "./theme.css"

export const metadata = { title: "DeepPrep" }

const initTheme = `try {
  if (localStorage.getItem("deepprep:last-course")) document.documentElement.dataset.returning = "true"
  const theme = localStorage.getItem("deepprep:theme")
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme
} catch {}`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initTheme }} /></head>
      <body>
        <header><div className="bar"><Brand /><Link className="nav" href="/">Courses</Link><Link className="nav practiceNav" href="/practice/">DSA Practice</Link><Appearance /></div></header>
        {children}
      </body>
    </html>
  )
}
