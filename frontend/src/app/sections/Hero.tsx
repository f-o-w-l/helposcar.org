import Image from "next/image";

import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.top} id="top">
      <div>
        <h1>Help us give hope to other pets like Oscar</h1>
        <p className={styles.lead}>
          Financial help for New Mexico pet owners, based on need, so their pets
          can have the surgery and physical rehabilitation they need.
        </p>
        <div className={styles.actions}>
          <a className="btn" href="#donate">
            Donate to OSCAR
          </a>
          <a className="btn" href="#apply">
            Apply for help
          </a>
        </div>
      </div>
      <fieldset className={styles.stage}>
        <legend className="sr-only">Oscar photos</legend>
        <figure className={styles.photoTwo}>
          <Image
            src="assets/happy-face.webp"
            width="232"
            height="227"
            alt="Oscar smiling at the camera"
          />
        </figure>
        <figure className={styles.photoOne}>
          <Image
            src="assets/oscar-flying.webp"
            width="179"
            height="218"
            alt="Oscar running in his cart, ears flying"
          />
        </figure>
      </fieldset>
      <p className={styles.note}>Albuquerque, New Mexico</p>
    </section>
  );
}
