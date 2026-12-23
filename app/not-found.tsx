import Link from "next/link";
import styles from "./public.module.css";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <p className={styles.big}>404</p>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.text}>
          This page does not exist or has moved.
        </p>
        <Link href="/" className={styles.button}>
          Back to home
        </Link>
      </section>
    </main>
  );
}