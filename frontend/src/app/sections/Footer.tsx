import { forwardRef } from "react";
import Image from "next/image";

import ContactForm from "../ContactForm";
import styles from "./Footer.module.css";

const Footer = forwardRef<HTMLElement>(function Footer(_, ref) {
  return (
    <footer ref={ref} className={styles.foot} id="contact">
      <Image
        className={styles.logo}
        src="assets/logo-white.svg"
        alt="The OSCAR Foundation"
        width="1096"
        height="416"
      />
      <div className={styles.grid}>
        <div>
          <h3>By mail</h3>
          <address>
            The OSCAR Foundation LLC
            <br />
            7200 Hensch NE
            <br />
            Albuquerque, NM 87109
          </address>
        </div>
        <div>
          <h3>By e-mail</h3>
          <p>
            <a className={styles.mail} href="mailto:info@helposcar.org">
              info@helposcar.org
            </a>
          </p>
        </div>
        <div>
          <h3>By phone or fax</h3>
          <p>
            Phone <a href="tel:+15058219101">(505) 821-9101</a>
            <br />
            Fax <a href="tel:+15058217286">(505) 821-7286</a>
          </p>
        </div>
        <div>
          <h3>Community</h3>
          <p>
            <a
              href="https://www.facebook.com/oscarfoundation"
              target="_blank"
              rel="noopener"
            >
              Facebook
            </a>
          </p>
        </div>
      </div>
      <section
        className={styles.contactForm}
        aria-labelledby="contact-form-title"
      >
        <h3 id="contact-form-title">Send OSCAR a message</h3>
        <p>
          Please don&apos;t use this form to submit your application for
          assistance.
          <br />
          Use the questionaire above.
        </p>
        <ContactForm />
      </section>
      <div className={styles.fine}>
        <span>&copy; The O.S.C.A.R. Foundation, Inc. All rights reserved.</span>
        <span>A 501(c)(3) non-profit in Albuquerque, New Mexico</span>
      </div>
    </footer>
  );
});

export default Footer;
