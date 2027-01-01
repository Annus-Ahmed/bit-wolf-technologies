import type { Metadata } from "next";
import { PageIntro } from "@/components/sections";
import { company } from "@/data/site";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function Privacy() {
  return (
    <>
      <PageIntro
        eyebrow="YOUR INFORMATION"
        title="Privacy Policy"
        description="How information shared through this website is intended to be handled."
      />
      <article className="container content-section legal">
        <p className="legal-notice">
          <strong>Draft for company and legal review.</strong> This policy must
          be reviewed and approved before the website begins collecting public
          enquiries.
        </p>
        <h2>Information you provide</h2>
        <p>
          The enquiry form collects your name, email address, project
          description, selected service, preferred contact method, and consent.
          You may also provide a company name, telephone number, and estimated
          project budget. Please avoid sending passwords, payment details, or
          sensitive personal information.
        </p>
        <h2>Why we use your information</h2>
        <p>
          Information is used to respond to your enquiry, discuss project
          requirements, and communicate about services you request. Consent to
          respond to an enquiry is not consent to unrelated marketing.
        </p>
        <h2>Service providers and security</h2>
        <p>
          When configured, enquiries are sent through Resend to the company’s
          designated email inbox. Hosting and email providers process technical
          information to operate the website. Rate limiting uses a hashed
          network identifier in the configured Redis provider with a short
          expiry. Access to enquiry information should be limited to people
          handling your request.
        </p>
        <h2>Retention and your choices</h2>
        <p>
          Enquiry information should be retained only as long as needed for the
          enquiry, an agreed project, or applicable record-keeping obligations.
          The company must confirm its retention schedule before launch. You may
          request access, correction, or deletion by calling {company.phone} or
          contacting the team on WhatsApp.
        </p>
        <h2 id="marketing">
          Marketing cookies, Meta Pixel and Conversions API
        </h2>
        <p>
          We remember your choice in local storage. When you accept, we also set
          a consent cookie so our server can check your choice. We use the Meta
          Pixel in your browser and the Conversions API on our server to measure
          and improve advertising. Both use the same event ID to avoid double
          counting. Meta may receive the page URL, IP address, browser and
          device information, cookie identifiers, service and portfolio views,
          phone and WhatsApp clicks, and whether an enquiry was sent
          successfully. We do not include your name, email, phone number,
          company or enquiry text in these events. Our server sends the page
          path without query parameters and may include existing Meta browser
          and click cookies (_fbp and _fbc).
        </p>
        <p>
          You can decline and still use the site and contact us. To withdraw
          permission for future tracking, open Cookie settings in the footer and
          select Decline. Clearing browser storage resets your choice. See{" "}
          <a href="https://www.facebook.com/privacy/policy/">
            Meta’s privacy policy
          </a>{" "}
          for details about how Meta uses information. External services such as
          WhatsApp have their own privacy policies.
        </p>
        <h2>Review before launch</h2>
        <p>
          The company must confirm its official privacy contact, provider
          arrangements, applicable obligations, and retention period before
          approving this draft.
        </p>
      </article>
    </>
  );
}
