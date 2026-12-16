import { cover } from "./catalog"

export function BannerArt({slug}: {slug:string}) {
  const src = cover("banner-" + slug)
  return <div className="art" aria-hidden="true" style={{backgroundImage: "url(" + src + ")"}}>
    <img src={src} alt="" fetchPriority="high" />
  </div>
}
