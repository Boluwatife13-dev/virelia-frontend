import Link from "next/link";
import Legal, { type Part } from "@/components/Legal";

const parts: Part[] = [
  {
    id: "collect",
    title: "What we collect",
    body: (
      <ul>
        <li>Account details: your name, email, phone number, date of birth, sex, state and NIN.</li>
        <li>Health records added by hospitals you visit, such as visit notes, lab results, prescriptions, allergies and vaccines.</li>
        <li>Appointments, messages with your doctor and your consent decisions.</li>
        <li>Security data: sign-in times, the device used and the IP address, so we can protect your account.</li>
      </ul>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <ul>
        <li>To give you one record that works across Virelia hospitals.</li>
        <li>To let the hospitals treating you see and add to your record.</li>
        <li>To book appointments and send reminders by email or SMS.</li>
        <li>To keep the service secure and investigate misuse.</li>
      </ul>
    ),
  },
  {
    id: "share",
    title: "Who can see your records",
    body: (
      <>
        <p>
          Doctors and staff at a hospital can see the records that hospital
          made for you. Another hospital can only see them if you agree, either
          in the app or on a signed form at the hospital.
        </p>
        <p>
          Virelia&apos;s own team cannot open patients&apos; medical records.
          We never sell your data or use it for advertising.
        </p>
      </>
    ),
  },
  {
    id: "protect",
    title: "How we protect it",
    body: (
      <ul>
        <li>Sensitive details are encrypted before they are stored.</li>
        <li>Hospital staff need a code from an authenticator app every time they log in.</li>
        <li>Every time someone opens a record, it is logged.</li>
        <li>Hospitals are checked against their state licence before they can join.</li>
      </ul>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the Nigeria Data Protection Act 2023, you can:</p>
        <ul>
          <li>See the information we hold about you and get a copy of it.</li>
          <li>Ask us to correct anything that is wrong. You can dispute a record from your dashboard.</li>
          <li>Withdraw consent you gave to share records.</li>
          <li>Close your account from your dashboard settings.</li>
          <li>Complain to the Nigeria Data Protection Commission.</li>
        </ul>
      </>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <p>
        We keep your account while it is open. Medical records may have to be
        kept for a period required by law even after you close your account.
        Security logs are kept so that access to records can be audited.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Children cannot open their own account. A parent or guardian, verified
        by a hospital, manages a child&apos;s record on their behalf.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <p>
        For any privacy question or request, use our{" "}
        <Link href="/contact">contact page</Link>. We may change this policy
        and will show the new date at the top when we do.
      </p>
    ),
  },
];

export default function Privacy() {
  return (
    <Legal
      tag="Privacy policy"
      title="How we look after your information"
      intro="Health records are personal. This page explains what Virelia collects, why, and the choices you have."
      summary={
        <>
          <b>In short:</b> hospitals you visit add to your record, other
          hospitals only see it if you agree, Virelia staff can&apos;t read it,
          and we never sell your data.
        </>
      }
      parts={parts}
    />
  );
}