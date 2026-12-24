import Link from "next/link";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Icon } from "@/components/Onboard";
import s from "@/app/info.module.css";

const i = {
  user: "M9 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0M5 21a7 7 0 0 1 14 0",
  steth: "M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2M20 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4",
  desk: "M3 10h18M5 10v10M19 10v10M8 6h8l2 4H6z",
  hosp: "M4 21V7l8-4 8 4v14M9 21v-5h6v5M12 8v4M10 10h4",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  id: "M4 5h16v14H4zM8 10a2 2 0 1 0 4 0 2 2 0 0 0-4 0M14 9h3M14 13h3M7 16h6",
  cal: "M7 3v4M17 3v4M4 9h16M5 5h14v15H5z",
  lab: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
  pill: "M9 3h6v4H9zM6 7h12v14H6zM12 11v6M9 14h6",
  kids: "M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M16 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4M3 20a5 5 0 0 1 10 0M13 20a3.5 3.5 0 0 1 7 0",
  chat: "M4 5h16v11H8l-4 4z",
  note: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h4",
  video: "M3 7h12v10H3zM15 10l6-3v10l-6-3",
  send: "M5 12h14M13 6l6 6-6 6",
  check: "M9 12l2 2 4-4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  staff: "M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2 21a6 6 0 0 1 12 0M16 11h6M19 8v6",
  log: "M4 6h16M4 12h16M4 18h10",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  key: "M15 7a4 4 0 1 1-3.9 5H9v2H7v2H4v-3l5.1-5.1A4 4 0 0 1 15 7z",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
};

const groups = [
  {
    icon: i.user,
    title: "For patients",
    text: "One account for your whole health history, whichever hospital you visit.",
    items: [
      [i.id, "One network ID", "A single ID that every Virelia hospital recognises, so you never start from scratch."],
      [i.cal, "Book visits online", "Find a doctor, see free times and book. Get reminders before your visit."],
      [i.lab, "Results and records", "See lab results, visit notes, allergies and vaccines as soon as they're added."],
      [i.pill, "Prescriptions", "Keep track of your medicines and get reminders to take them."],
      [i.kids, "Children's records", "Parents and guardians manage their children's health records from one account."],
      [i.check, "You approve every share", "No hospital sees your records from another hospital unless you agree."],
    ],
  },
  {
    icon: i.steth,
    title: "For doctors",
    text: "The patient's history in front of you, and less paperwork after each visit.",
    items: [
      [i.note, "Visit notes", "Record vitals, diagnoses and notes during the visit, linked to the patient's record."],
      [i.pill, "Safe prescribing", "Write prescriptions with an allergy check before anything is saved."],
      [i.lab, "Lab orders", "Order tests and see results come back from the lab."],
      [i.send, "Referrals", "Refer a patient to another hospital, with their consent to share records."],
      [i.video, "Video visits", "Start a video consultation straight from the appointment."],
      [i.chat, "Messages", "Message patients about their visit without sharing your phone number."],
    ],
  },
  {
    icon: i.desk,
    title: "For the front desk",
    text: "Everything needed to keep the waiting room moving.",
    items: [
      [i.cal, "Check-in", "See today's list, check patients in and mark no-shows."],
      [i.user, "Register patients", "Register people who can't sign up themselves, with or without a NIN."],
      [i.lab, "Lab and pharmacy", "Take samples, enter results and hand out prescribed medicines."],
      [i.check, "Paper consent", "Record consent for patients who agree on paper instead of in the app."],
    ],
  },
  {
    icon: i.hosp,
    title: "For hospital admins",
    text: "Run your hospital's presence on the network.",
    items: [
      [i.staff, "Staff", "Invite doctors and front desk staff, and remove access when someone leaves."],
      [i.send, "Referrals and transfers", "Send referrals out and answer requests for records from other hospitals."],
      [i.star, "Ratings", "See how patients rate their visits with each doctor."],
      [i.log, "Activity log", "Check who signed in and who opened a record at your hospital."],
    ],
  },
  {
    icon: i.shield,
    title: "Security and privacy",
    text: "Built for medical records from day one.",
    items: [
      [i.key, "Two-step login for staff", "Every staff login needs a code from an authenticator app."],
      [i.lock, "Encrypted records", "Sensitive details are encrypted before they are stored."],
      [i.eye, "Full audit trail", "Every time someone opens a record, it is logged."],
      [i.hosp, "Verified hospitals", "Each hospital's licence is checked before it can join."],
    ],
  },
];

export default function Features() {
  return (
    <div className={s.page}>
      <Navbar />
      <section className={s.hero}>
        <span className={s.tag}>Features</span>
        <h1>Everything a connected hospital network needs</h1>
        <p>
          Virelia gives patients, doctors, front desk staff and hospital admins
          their own tools, all working on the same secure record.
        </p>
      </section>

      <section className={s.body}>
        {groups.map((g) => (
          <div key={g.title} className={s.group}>
            <div className={s.groupHead}>
              <span className={s.badge}>
                <Icon d={g.icon} size={24} />
              </span>
              <h2>{g.title}</h2>
              <p>{g.text}</p>
            </div>
            <div className={s.cards}>
              {g.items.map(([d, title, text]) => (
                <div key={title} className={s.card}>
                  <h3>
                    <Icon d={d} size={20} />
                    {title}
                  </h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className={s.band}>
        <div>
          <h2>Ready to join Virelia?</h2>
          <p>Free for patients. Hospitals apply in a few minutes.</p>
        </div>
        <div className={s.ctas}>
          <Link href="/register" className={s.main}>
            Create free account
          </Link>
          <Link href="/apply" className={s.alt}>
            Apply as a hospital
          </Link>
        </div>
      </section>
      <Footer />
    </div>
  );
}