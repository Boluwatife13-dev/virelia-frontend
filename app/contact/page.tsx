import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactForm from "./ContactForm";
import s from "./contact.module.css";

export const metadata = { title: "Contact | Virelia" };

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const mail = (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </Icon>
);

const phone = (
  <Icon>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  </Icon>
);

const pin = (
  <Icon>
    <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);

const hospital = (
  <Icon>
    <path d="M4 21V5h16v16M9 21v-4h6v4M12 8v5M9.5 10.5h5" />
  </Icon>
);

const person = (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
);

const shield = (
  <Icon>
    <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
  </Icon>
);

const guide = [
  {
    icon: person,
    title: "Patients",
    text: "Help with your account, records or bookings",
    email: "support@virelia.ng",
  },
  {
    icon: hospital,
    title: "Hospitals",
    text: "Joining Virelia or onboarding your staff",
    email: "hospitals@virelia.ng",
  },
  {
    icon: shield,
    title: "Data protection",
    text: "Requests about your personal data",
    email: "dpo@virelia.ng",
  },
];

const lines = [
  {
    icon: mail,
    title: "Email",
    text: "support@virelia.ng",
    href: "mailto:support@virelia.ng",
  },
  {
    icon: phone,
    title: "Phone",
    text: "+234 800 000 0000",
    href: "tel:+2348000000000",
  },
  { icon: pin, title: "Office", text: "Ikeja, Lagos, Nigeria" },
  {
    icon: hospital,
    title: "Find a hospital",
    text: "See hospitals on Virelia",
    href: "/hospitals",
  },
];

const faqs = [
  [
    "How do I get my records from another hospital?",
    "Ask your new hospital to request them. You approve the transfer in your account before anything is shared.",
  ],
  [
    "Is my health data safe?",
    "Your records are only shared with your consent, and your access log shows everyone who opened them.",
  ],
  [
    "How does my hospital join Virelia?",
    "Apply online. Our team checks the licence and documents, then the hospital admin gets an invite.",
  ],
  [
    "I forgot my password. What do I do?",
    "Use Forgot password on the login page to get a reset code by email.",
  ],
];

export default function Contact() {
  return (
    <>
      <Navbar />
      <section className={s.hero}>
        <div>
        <span className={s.pill}>We are here to help</span>
        <h1>Talk to the Virelia team</h1>
        <p>
          Questions about your records, your account or bringing
          your hospital onto Virelia? Send us a message.
        </p>
        <div className={s.chips}>
          <a href="mailto:support@virelia.ng" className={s.chip}>
            {mail} Email us
          </a>
          <a href="tel:+2348000000000" className={s.chip}>
            {phone} Call us
          </a>
        </div>
        </div>
        <aside className={s.guide}>
          <p className={s.guideTitle}>Who to contact</p>
          {guide.map((g) => (
            <div key={g.title} className={s.guideRow}>
              <span className={s.icon}>{g.icon}</span>
              <div>
                <b>{g.title}</b>
                <small>{g.text}</small>
                <a href={`mailto:${g.email}`}>{g.email}</a>
              </div>
            </div>
          ))}
        </aside>
      </section>

      <section className={s.wrap}>        <div className={s.form}>
          <h2 className={s.formTitle}>Send us a message</h2>
          <p className={s.formText}>
            Fill in the form and we will reply by email.
          </p>
          <ContactForm />
        </div>

        <div className={s.info}>
          <div className={s.panel}>
            <h3 className={s.panelTitle}>Get in touch</h3>
            {lines.map((l) => {
              const inner = (
                <>
                  <span className={s.icon}>{l.icon}</span>
                  <div>
                    <b>{l.title}</b>
                    <small>{l.text}</small>
                  </div>
                </>
              );
              return l.href ? (
                <a key={l.title} href={l.href} className={s.line}>
                  {inner}
                </a>
              ) : (
                <div key={l.title} className={s.line}>
                  {inner}
                </div>
              );
            })}
          </div>

          <div className={s.apply}>
            <h3>Run a hospital or clinic?</h3>
            <p>Join the network and share records safely.</p>
            <a href="/apply">Apply to join</a>
          </div>
        </div>
      </section>

      <section className={s.faq}>
        <h2>Quick answers</h2>
        <div className={s.faqList}>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <Footer />
    </>
  );
}