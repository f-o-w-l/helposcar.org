import Image from "next/image";

import styles from "./Donate.module.css";

export default function Donate() {
  return (
    <section className={styles.donate} id="donate">
      <div>
        <h2>Donate any amount, however big or small</h2>
        <p className={styles.lead}>
          OSCAR depends entirely on donations to do our work. Help us give hope
          to other pets like Oscar that need it.
        </p>
        <p>
          All donations go toward needy pets. You may specify a person, animal,
          or business if you would like the donation to be made on their behalf
          or in memory of a loved one.
        </p>
        <form
          action="https://www.paypal.com/donate"
          method="post"
          target="_blank"
        >
          <input type="hidden" name="hosted_button_id" value="P7KXG3GTAB73A" />
          <button className="btn" type="submit">
            Donate with PayPal
          </button>
        </form>
        <p className={styles.thanks}>💜 Oscar thanks you for your help! 💜</p>
      </div>
      <div className={styles.fair}>
        <figure className={styles.print}>
          <Image
            src="assets/artisans-for-oscar.webp"
            width="475"
            height="615"
            alt="Artisans for OSCAR Arts and Crafts Fair flyer"
          />
        </figure>
        <p>
          Artisans for OSCAR, an arts and crafts fair at FiberWorks on Paseo del
          Norte, benefiting the Foundation.
        </p>
      </div>
    </section>
  );
}
