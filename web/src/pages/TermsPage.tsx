import { useTranslation } from "react-i18next";
import { LegalPage, List, Section } from "./LegalPage";

export default function TermsPage() {
  const { t } = useTranslation("pages");
  return (
    <LegalPage title={t("terms.title")}>
      <p>
        By using Jobsmith you agree to these terms. If you don't agree, please don't use the service.
      </p>

      <Section title="What Jobsmith is">
        <p>
          Jobsmith uses AI to draft a resume, a cover letter and answers to application questions from
          the details you give and the job post you provide. The results are drafts to help you. They
          are not professional career, legal or employment advice.
        </p>
      </Section>

      <Section title="No guarantees">
        <p>
          We can't promise that you will get an interview or a job, or that a resume will pass any
          particular applicant tracking system. AI can make mistakes or describe things in ways that
          don't match your experience. You must read everything and correct it before you use it.
        </p>
      </Section>

      <Section title="Your responsibilities">
        <List
          items={[
            "Give accurate details. You are responsible for what you send to employers.",
            "Do not submit content that is illegal, or that you have no right to use.",
            "Do not use scripts, bots or other automated means, and do not try to get around the limits or the human check.",
            "Do not try to disrupt, overload or reverse-engineer the service.",
          ]}
        />
      </Section>

      <Section title="Your content">
        <p>
          You keep ownership of the details you enter and of the documents Jobsmith creates for you.
          You allow us, and the service providers we use, to process your content only to provide the
          service to you, as described in the privacy page.
        </p>
      </Section>

      <Section title="Third-party services">
        <p>
          Jobsmith relies on services run by others, such as an AI provider, a bot-protection service
          and an email service. Their own terms apply to the parts they provide, and we are not
          responsible for them.
        </p>
      </Section>

      <Section title="Availability and changes">
        <p>
          Jobsmith is free, and we may change, limit or stop any part of it at any time, including the
          daily limits. We try to keep it running, but we can't promise it will always be available or
          error-free.
        </p>
      </Section>

      <Section title="Liability">
        <p>
          Jobsmith is provided "as is". To the extent the law allows, we are not responsible for lost
          opportunities, or for any indirect or consequential loss arising from your use of the service.
          Nothing in these terms limits rights you have under the law that cannot be limited.
        </p>
      </Section>

      <Section title="Changes to these terms">
        <p>
          We may update these terms. The date at the top shows the latest version, and using Jobsmith
          after a change means you accept it.
        </p>
      </Section>

      <Section title="Governing law and contact">
        <p>
          These terms are governed by the laws of Nigeria, without taking away any consumer rights you
          have where you live. You can contact us through the "Send feedback" link at the bottom of any
          page.
        </p>
      </Section>
    </LegalPage>
  );
}