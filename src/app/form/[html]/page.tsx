"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function LandingPage() {
  const { html } = useParams<{ html: string }>();
  const store = encodeURIComponent(html ?? "");

  return (
    <div className="w-full max-w-[800px] mx-auto">
      <Image src="/html-nps_01.png" width={800} height={518} alt="Header" />
      <div className="flex">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
          <Link
            key={score}
            href={`/${score}/${store}?source=qrcode`}
            className="block"
          >
            <Image
              src={`/html-nps_${(score + 2).toString().padStart(2, "0")}.png`}
              width={
                score === 0 || score === 10
                  ? 99
                  : score === 1
                  ? 65
                  : score === 2 || score === 5 || score === 6 || score === 8
                  ? 68
                  : score === 3 || score === 7 || score === 9
                  ? 66
                  : 67 // score === 4
              }
              height={187}
              alt={`Score ${score}`}
            />
          </Link>
        ))}
      </div>
      <Link
        href="https://qrco.de/appmartminas"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image src="/html-nps_14.png" width={800} height={371} alt="QR Code" />
      </Link>
      <Image src="/html-nps_14-14.png" width={800} height={431} alt="Footer" />
    </div>
  );
}
