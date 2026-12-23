import Link from "next/link";
import s from "./site.module.css";
import ThemeToggle from "./ThemeToggle";

const links = [
  ["Home", "/"],
  ["Features", "/features"],
  ["Hospitals", "/hospitals"],
  ["For hospitals", "/for-hospitals"],
  ["FAQs", "/faqs"],
  ["Contact", "/contact"],
];

export default function Navbar() {
  return (
    <header className={s.nav}>
      <Link href="/" className={s.logo}>
        <span className={s.mark} />
        Virelia
      </Link>
      <nav className={s.links}>
        {links.map(([label, href]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
      <div className={s.actions}>
        <ThemeToggle />
        <Link href="/login" className={s.ghost}>
          Log in
        </Link>
        <Link href="/register" className={s.solid}>
          Get started
        </Link>
      </div>
    </header>
  );
}