import Link from "next/link";
import Legal, { type Part } from "@/components/Legal";

const parts: Part[] = [
  {
    id: "about",
    title: "About Virelia",
    body: (
      <p>
        Virelia is a network that connects hospitals so patients can keep one
        health record. Hospitals provide the medical care. Virelia provides the
        software that stores and shares records with your consent.
      </p>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <ul>
        <li>You must be 18 or older to open an account yourself.</li>
        <li>The details you give, including your NIN, must be true and your own.</li>
        <li>Keep your password private. Tell us straight away if you think someone else has used your account.</li>
        <li>Parents and guardians may manage a child&apos;s record once a hospital has verified the link.</li>
      </ul>
    ),
  },
  {
    id: "care",
    title: "Medical care",
    body: (
      <p>
        Virelia is not a medical provider and does not give medical advice.
        Your doctor and hospital are responsible for your care. In an
        emergency, go to the nearest hospital or call emergency services. Do
        not wait for a message or appointment on Virelia.
      </p>
    ),
  },
  {
    id: "bookings",
    title: "Bookings and fees",
    body: (
      <p>
        Each doctor&apos;s fee is shown before you book and is paid to the
        hospital. Please cancel from your dashboard if you can&apos;t attend,
        so the time can be given to someone else.
      </p>
    ),
  },
  {
    id: "hospitals",
    title: "Hospitals and staff",
    body: (
      <ul>
        <li>Hospitals must hold a valid licence and keep their details up to date.</li>
        <li>Staff may only open the records of patients they are caring for.</li>
        <li>Records must only be shared with the patient&apos;s consent.</li>
        <li>We may suspend a hospital or staff account that breaks these rules.</li>
      </ul>
    ),
  },
  {
    id: "use",
    title: "Fair use",
    body: (
      <p>
        Don&apos;t try to access records or accounts that aren&apos;t yours,
        interfere with the service, or use it to harass anyone. We may close
        accounts that do.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: (
      <p>
        We may update these terms and will show the new date at the top. Using
        Virelia after a change means you accept the new terms. Questions? Use
        our <Link href="/contact">contact page</Link>. See also our{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
    ),
  },
];

export default function Terms() {
  return (
    <Legal
      tag="Terms of use"
      title="The rules for using Virelia"
      intro="These terms apply to everyone who uses Virelia: patients, guardians, hospitals and their staff."
      summary={
        <>
          <b>In short:</b> give true details, keep your login private, only
          open records you&apos;re allowed to, and remember that your hospital,
          not Virelia, is responsible for your medical care.
        </>
      }
      parts={parts}
    />
  );
}