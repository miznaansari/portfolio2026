import Link from "next/link";
import { profile } from "@/lib/portfolio-data";

export default function Footer() {
  return (
    <footer className="gutter flex flex-col gap-6 bg-pit pb-24 pt-10 text-[15px] wide:flex-row wide:items-end wide:justify-between wide:pb-10 wide:pr-[190px]">
      <div>
        <p className="font-semibold">{profile.name}</p>
        <p className="mt-1 text-muted">
          {profile.role}, {profile.location}
        </p>
      </div>
      <ul className="flex flex-wrap gap-x-7 gap-y-2 text-soft">
        {[
          ["Projects", "/projects"],
          ["Experience", "/experience"],
          ["Contact", "/contact"],
        ].map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="line-link">
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-muted">© 2026 {profile.name}</p>
    </footer>
  );
}
