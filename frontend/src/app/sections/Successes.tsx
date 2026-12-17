import Image from "next/image";

import styles from "./Successes.module.css";

export default function Successes() {
  return (
    <section className={styles.wins} id="successes">
      <div className={styles.head}>
        <h2>Rehab successes</h2>
      </div>
      <div className={styles.list}>
        <article className={styles.win}>
          <div className={styles.photo}>
            <figure className={styles.s1}>
              <Image
                src="assets/sodzo.webp"
                width="112"
                height="152"
                alt="Sodzo on the beach"
              />
            </figure>
          </div>
          <div>
            <h3>Sodzo</h3>
            <p>
              Sodzo is blind and underwent neck surgery last year. He
              didn&apos;t really like the underwater treadmill during therapy
              but seems to like the water now and is doing fantastic!
            </p>
          </div>
        </article>
        <article className={styles.win}>
          <div className={styles.photo}>
            <figure className={styles.s2}>
              <Image
                src="assets/doobie.webp"
                width="148"
                height="139"
                alt="Doobie with a pink toy"
              />
            </figure>
          </div>
          <div>
            <h3>Doobie</h3>
            <p>
              Doobie has Addison&apos;s disease and knee arthritis and has used
              underwater therapy to help with conditioning.
            </p>
          </div>
        </article>
        <article className={styles.win}>
          <div className={styles.photo}>
            <figure className={styles.s4}>
              <Image
                src="assets/nicky.webp"
                width="157"
                height="102"
                alt="Nicky resting during therapy"
              />
            </figure>
          </div>
          <div>
            <h3>Nicky</h3>
            <p>
              Nicky had a saddle thrombus, causing a blockage of blood flow, due
              to a heart condition and had no function in his back legs. Therapy
              helped him walk again.
            </p>
          </div>
        </article>
        <article className={styles.win}>
          <div className={styles.photo}>
            <figure className={styles.s3}>
              <Image
                src="assets/indy.webp"
                width="192"
                height="171"
                alt="Indy on the grass"
              />
            </figure>
          </div>
          <div>
            <h3>Indy</h3>
            <p>
              Indy is an agility Aussie who had a ruptured cruciate and
              recovered from two surgeries. She is back to agility trials and on
              her way to finishing her title.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
