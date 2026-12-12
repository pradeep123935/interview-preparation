import type { ReactNode } from "react"
import Brand from "./brand"
import "./theme.css"

export const metadata = { title: "DeepPrep" }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header><div className="bar"><Brand /></div></header>
        {children}
      </body>
    </html>
  )
}
