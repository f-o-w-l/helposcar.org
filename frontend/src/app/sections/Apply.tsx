"use client";

import { useState } from "react";

import styles from "./Apply.module.css";

const guidelines = [
  {
    question: "Do you live in New Mexico?",
    answer: "yes",
    message:
      "The Foundation can only help legal residents of New Mexico living in-state.",
  },
  {
    question: "Has your pet still to be treated?",
    answer: "yes",
    message:
      "The Foundation focuses on animals that have not had the care they need yet, so a bill for treatment already done cannot be covered.",
  },
  {
    question: "Is it surgery or physical rehabilitation, beyond routine care?",
    answer: "yes",
    message:
      "Routine care, such as spay or neuter, vaccines, heartworm prevention or an office visit, is outside what the Foundation covers.",
  },
  {
    question:
      "Will your veterinarian accept a check from OSCAR after treatment?",
    answer: "yes",
    message:
      "The Foundation pays your veterinarian by check once treatment is done and an itemized bill arrives, so your vet needs to agree to that.",
  },
  {
    question: "Is your pet spayed or neutered, or will you agree to it?",
    answer: "yes",
    message:
      "Pets helped by the Foundation are spayed or neutered, so this needs your agreement.",
  },
  {
    question: "Are you willing and able to provide proof of income?",
    answer: "yes",
    message:
      "The Foundation is a non-profit that helps people based on need, so proof of income is required.",
  },
  {
    question: "Is this your first application to OSCAR?",
    answer: "yes",
    message:
      "Owners who have had help from the Foundation before are not usually eligible again, unless the Board approves it.",
  },
] as const;

export default function Apply() {
  const [answers, setAnswers] = useState<Record<number, "yes" | "no">>({});
  const missed = guidelines
    .map((guideline, index) => {
      const answer = answers[index];
      return answer && answer !== guideline.answer ? guideline.message : null;
    })
    .find((message) => message !== null);
  const complete = Object.keys(answers).length === guidelines.length;

  return (
    <section id="apply" className={styles.apply}>
      <div>
        <h2>Apply for help</h2>
        <p className={styles.lead}>
          If you have a loved animal and can&apos;t find the money for needed
          surgery or physical rehabilitation, let us know. We may be able to
          help. Keep in mind that we can&apos;t help everyone, but we give each
          application heartfelt consideration.
        </p>
        <p>
          <span className={styles.residents}>New Mexico residents only</span>
        </p>
        <p>
          Print the form and fill it out completely, with your
          veterinarian&apos;s diagnosis on their letterhead, the recommended
          treatment, prognosis, estimated cost, and proof of income.
        </p>
        <p>
          <a
            className="btn"
            href="/assistance-application.pdf"
            target="_blank"
            rel="noopener"
          >
            The application form (PDF)
          </a>
        </p>
        <div className={styles.post}>
          <div>
            <h3>Mail it to</h3>
            <address>
              The OSCAR Foundation LLC
              <br />
              7200 Hensch NE
              <br />
              Albuquerque, NM 87109
            </address>
          </div>
          <div>
            <h3>Or fax it to</h3>
            <p>
              <a href="tel:+15058217286">(505) 821-7286</a>
            </p>
            <h3>Questions</h3>
            <p>
              <a href="tel:+15058219101">(505) 821-9101</a>
            </p>
          </div>
        </div>
        <p>
          We will review your application and let you know as quickly as we can.
        </p>
      </div>
      <div className={styles.check}>
        <h3>Can OSCAR help?</h3>
        <p className={styles.sub}>
          A quick look at the Foundation&apos;s own guidelines before you fill
          out the form.
        </p>
        <div>
          {guidelines.map((guideline, index) => (
            <div className={styles.question} key={guideline.question}>
              <span>{guideline.question}</span>
              <div
                className={styles.answers}
                role="group"
                aria-label={guideline.question}
              >
                {(["yes", "no"] as const).map((value) => (
                  <button
                    type="button"
                    key={value}
                    aria-pressed={answers[index] === value}
                    onClick={() =>
                      setAnswers((current) => ({ ...current, [index]: value }))
                    }
                  >
                    {value === "yes" ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div
          className={`${styles.verdict}${complete && !missed ? ` ${styles.verdictOk}` : ""}`}
          aria-live="polite"
        >
          {missed ? (
            <>
              {missed}
              <br />
              <br />
              Questions about your case:{" "}
              <a href="tel:+15058219101">(505) 821-9101</a>.
            </>
          ) : complete ? (
            <>
              It sounds like you can apply, but this is NOT a complete list of
              requirements. Please print and fill out the application form
              completely, and send it with your veterinarian&apos;s diagnosis,
              estimate, and proof of income.
              <br />
              <a
                className={styles.verdictButton}
                href="/assistance-application.pdf"
                target="_blank"
                rel="noopener"
              >
                The application form (PDF)
              </a>
            </>
          ) : Object.keys(answers).length ? (
            "So far so good. Answer the rest to see where you stand."
          ) : (
            "Answer the questions to see where you stand."
          )}
        </div>
      </div>
    </section>
  );
}
