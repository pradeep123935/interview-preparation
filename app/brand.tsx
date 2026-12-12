import Image from "next/image"
import Link from "next/link"

export default function Brand() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
  return (
    <Link className="brand" href="/">
      <Image src={basePath + "/icon.svg"} width={36} height={36} alt="" unoptimized />
      DeepPrep
    </Link>
  )
}
