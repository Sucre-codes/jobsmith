import { useTranslation } from "react-i18next";
import { LegalPage, List, Section } from "./LegalPage";

export default function PrivacyPage() {
  const { t } = useTranslation("pages");
  return (
    <LegalPage title={t("privacy.title")}>
      <p>
        This page explains what happens to your information when you use Jobsmith. It is written in
        plain language on purpose.
      </p>

      <Section title="The short version">
        <List
          items={[
            "There are no accounts. You don't sign up.",
            "Jobsmith doesn't keep your resume or the job text on its servers.",
            "Your text is sent to an AI service so it can write your resume, cover letter and answers.",
            "Anything you choose to save stays in your own browser, and you can delete it at any time.",
          ]}
        />
      </Section>

      <Section title="Who we are">
        <p>
          Jobsmith is run by <a href="https://abiaakpe.netlify.app" target="blank">SucreX</a> . You can reach us through the "Send feedback" link at
          the bottom of any page.
        </p>
      </Section>

      <Section title="What happens when you use Jobsmith">
        <p>
          When you paste a job post, or a link to one, and fill in your details, that information
          travels through our server to an AI service provider. The provider writes your resume, cover
          letter and answers, and we send the result back to you. If you paste a link, our server
          fetches that public web page to read the job description.
        </p>
        <p>
          We do not store this content, and we do not use it to train AI models. The AI provider
          processes it under its own terms and privacy policy. We currently use Groq. Our providers
          may process data in other countries, including the United States.
        </p>
      </Section>

      <Section title="What stays on your device">
        <p>
          Jobsmith does not set cookies of its own. It uses your browser's storage to remember the
          following:
        </p>
        <List
          items={[
            "Saved details, only if you choose to save them: contact details, links, spoken languages, jobs, education and projects. They are kept for up to 14 days after you last use them. Skills, tools and certifications are never saved.",
            "Your current application: the job, your details, the resume and cover letter, and your questions and answers. Kept for up to 14 days.",
            "Your progress in the current tab, until you close it.",
            "An anonymous pass: a random code we sign, valid for about 24 hours. It lets us apply fair limits and contains no personal information.",
            "Your preferences: language, light or dark theme, and resume look.",
          ]}
        />
        <p>
          The "Delete my data" link at the bottom of every page removes your saved details, your
          current application and your tab progress. The anonymous pass and your preferences stay until
          you clear the site's data in your browser settings.
        </p>
      </Section>

      <Section title="Technical data and logs">
        <p>
          For each request, our server records which feature was used, whether it worked, how long it
          took, how many AI tokens it used, and a shortened version of the anonymous pass. It does not
          record the text you send. We hold your IP address in memory only to apply rate limits. Our
          hosting provider may also keep standard server logs, including IP addresses, for security and
          reliability.
        </p>
      </Section>

      <Section title="Bot protection">
        <p>
          To keep automated programs away, Jobsmith uses Cloudflare Turnstile. It loads a script from
          Cloudflare, which may process technical information such as your IP address and browser
          characteristics to tell people from bots. See Cloudflare's privacy policy for details.
        </p>
      </Section>

      <Section title="Feedback">
        <p>
          If you send feedback, we receive your message, your email address if you add one, the screen
          you were on, your window size and your browser type. It arrives by email through an email
          service provider (currently Resend). We use it to improve Jobsmith and to reply if you asked
          us to, and we delete it when we no longer need it.
        </p>
      </Section>

      <Section title="Advertising">
        <p>
          When ads are shown on Jobsmith, they are provided by Google AdSense. Google and its partners
          may use cookies and similar technologies to show and measure ads. Where the law requires it,
          we ask for your consent first, and you can change your choice at any time.
        </p>
      </Section>

      <Section title="Your rights">
        <p>
          Depending on where you live, including under the GDPR, the UK GDPR and Nigeria's Data
          Protection Act, you may have the right to access, correct or delete your personal data, to
          object to how it is used, and to complain to your data protection authority. Because we do not
          keep your resume content, most of your data is already in your own hands. For anything else we
          might hold, such as a feedback message, contact us through the feedback link.
        </p>
      </Section>

      <Section title="Children">
        <p>Jobsmith is not meant for children under 16.</p>
      </Section>

      <Section title="Changes">
        <p>
          If we change this page, we will update the date at the top. For significant changes we will
          say so clearly on this page.
        </p>
      </Section>
    </LegalPage>
  );
}