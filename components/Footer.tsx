import Link from "next/link";
import s from "./site.module.css";

const groups = [
  {
    title: "Platform",
    links: [
      ["Features", "/features"],
      ["Hospitals", "/hospitals"],
      ["For hospitals", "/for-hospitals"],
      ["FAQs", "/faqs"],
    ],
  },
  {
    title: "Company",
    links: [
      ["Contact", "/contact"],
      ["Privacy policy", "/privacy"],
      ["Terms of use", "/terms"],
    ],
  },
  {
    title: "Get started",
    links: [
      ["Sign up", "/register"],
      ["Log in", "/login"],
      ["Apply as a hospital", "/apply"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.cols}>
        <div>
          <p className={s.brand}>Virelia</p>
          <p className={s.about}>
            One connected health record for every patient,
            across every hospital in Nigeria.
          </p>
        </div>
        {groups.map((g) => (
          <div key={g.title} className={s.col}>
            <p className={s.head}>{g.title}</p>
            {g.links.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <p className={s.bottom}>
        © 2026 Virelia. All rights reserved.
      </p>
    </footer>
  );
}