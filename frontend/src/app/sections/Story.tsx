"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import Image from "next/image";

import styles from "./Story.module.css";

const Story = forwardRef<HTMLElement>(function Story(_, forwardedRef) {
  const chaptersRef = useRef<(HTMLElement | null)[]>([]);
  const [bandageStyle, setBandageStyle] = useState({
    transform: "none",
    opacity: 1,
  });
  const [patchOpacity, setPatchOpacity] = useState(1);
  const [caption, setCaption] = useState("Oscar, found in 2004");
  const setChapterRef = (index: number) => (element: HTMLElement | null) => {
    chaptersRef.current[index] = element;
  };

  useEffect(() => {
    const chapters = chaptersRef.current.filter(
      (chapter): chapter is HTMLElement => chapter !== null,
    );
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const update = () => {
      if (!chapters.length) return;

      const viewportHeight = window.innerHeight;
      const first = chapters[0].getBoundingClientRect();
      const last = chapters.at(-1)?.getBoundingClientRect();
      if (!last) return;

      const start = first.top + first.height * 0.3 - viewportHeight * 0.6;
      const end = last.top + last.height * 0.3 - viewportHeight * 0.6;
      const progress = Math.min(1, Math.max(0, -start / (end - start || 1)));
      let chapterIndex = 0;
      chapters.forEach((chapter, index) => {
        if (chapter.getBoundingClientRect().top < viewportHeight * 0.6)
          chapterIndex = index;
      });

      const finalChapterTop =
        chapters.at(-1)?.getBoundingClientRect().top ?? viewportHeight;

      const removalProgress = reducedMotion
        ? 1
        : Math.max(
            0,
            Math.min(
              1,
              (viewportHeight * 0.75 - finalChapterTop) /
                (viewportHeight * 0.75 - viewportHeight * 0.25),
            ),
          );

      setBandageStyle({
        transform: `translate(${removalProgress * 150}px, ${-progress * 4 - removalProgress * 120}px) rotate(${-progress * 7 - removalProgress * 38}deg)`,
        opacity: reducedMotion ? 0 : 1 - removalProgress,
      });
      setPatchOpacity(reducedMotion ? 0 : 1 - removalProgress);
      setCaption(chapters[chapterIndex]?.dataset.cap ?? "");
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section
      ref={forwardedRef}
      className={styles.story}
      id="about-oscar"
      aria-label="Oscar's story"
    >
      <div className={styles.pawColumn}>
        <div className={styles.sticky}>
          <svg
            className={styles.paw}
            id="paw"
            viewBox="852 150 250 262"
            role="img"
            aria-label="The OSCAR paw, its bandage coming off as Oscar's story is told"
          >
            <path
              id="paw-base"
              fill="currentColor"
              fillRule="evenodd"
              d="M976.2,389.1C971.4,385.6 962.5,374 955.3,361.9C950.6,353.8 944.3,347.2 936.2,341.6C930.7,337.8 922.2,336.9 898.5,337.7C871.1,338.5 868.4,336.9 868.7,320C868.9,306.9 875.5,285.8 880.1,283.5C881.6,282.7 883.2,281 883.5,279.8C884.5,276.6 887.9,273.1 892,271C893.9,270 896.8,267.8 898.4,266.1C900.1,264.4 901.9,263 902.6,263C903.2,263 904.8,262.1 906.2,261C908.9,259 916.4,256 919.2,256C920.2,256 921.7,255.2 922.7,254.1C923.7,253.1 926.5,252 929,251.6C931.4,251.2 934,250.4 934.8,249.8C935.6,249.1 941.6,248.6 951.3,248.6C966.2,248.5 966.6,248.5 973.5,251.6C977.4,253.3 981.7,255 983.1,255.3C984.5,255.7 987.2,257.2 988.9,258.7C998.8,267.2 1001,269.4 1001,271.1C1001,272.1 1001.4,273.1 1001.9,273.5C1003.1,274.2 1009,285.9 1009,287.5C1009,288.2 1009.9,289.5 1011,290.5C1012.1,291.5 1013,293.6 1013,295.2C1013,296.8 1013.6,299.1 1014.4,300.3C1015.2,301.5 1016.1,304.7 1016.5,307.5C1016.9,310.2 1017.8,313.3 1018.6,314.4C1020.5,317.2 1020.5,335.5 1018.5,339C1017.7,340.4 1017.1,343.1 1017,345.1C1017,347 1016.3,349.5 1015.5,350.6C1014.7,351.6 1014,353.6 1014,355C1013.9,362 999.6,383.7 991.8,388.6C985.4,392.7 981.3,392.8 976.2,389.1ZM1040.1,323.3C1038.8,323 1035.4,320.5 1032.5,317.6C1024.7,309.8 1023.6,303.2 1027.2,285C1030.5,267.9 1044.2,254.6 1058.5,254.5C1063.9,254.5 1065.1,254.9 1069.7,258.3C1072.6,260.4 1075.5,263.6 1076.5,265.8C1077.5,267.8 1079.3,270.9 1080.6,272.7C1085.2,278.9 1083,286.9 1071.7,305.5C1063.5,318.9 1051.5,325.7 1040.1,323.3ZM1004.9,265.7C997.7,260.6 995.6,256.6 995.2,246.8C994.4,231.3 998.1,219.6 1006.4,210.3C1019.5,195.7 1036.8,195.9 1045.6,210.7C1048.3,215.1 1048.5,216.3 1048.5,225C1048.5,234.2 1048.3,234.8 1043.9,244C1035.7,260.9 1028.4,267.1 1016,267.7C1009.3,268.1 1008.1,267.9 1004.9,265.7ZM886.4,256.5C878.9,253.2 874.7,244.8 874.7,233.5C874.7,219.3 879,207.6 887.5,198.8C905.7,179.8 930.1,190.3 928.9,216.7C928.2,230.9 916.9,249.9 905.8,255.4C899.9,258.3 891.7,258.8 886.4,256.5ZM948.5,239.5C939.4,234.9 935.3,224.9 936.9,211.1C939.4,190.7 946.3,180 961.6,172.8C966.2,170.7 968,169.3 968,167.9C968,166.9 968.7,166 969.5,166C970.3,166 971,166.8 971,167.9C971,169 973.1,171 976.9,173.4C993,183.3 995.2,197.9 984,220C975.6,236.4 959.8,245.1 948.5,239.5Z"
            />
            <g id="paw-removal" style={{ opacity: 1 }}>
              <path
                className={styles.patch}
                id="patch"
                d="M992.7,316.5C996.7,313.7 999.3,298.4 996.6,293.2C994.6,289.3 991.5,288.2 978,287C971.7,286.4 962.7,285.2 958,284.4C953.3,283.7 946.8,283 943.5,283C940.1,283 932.4,282.3 926.2,281.4C910.1,279.2 905.1,279.7 902.4,283.7C899.9,287.4 898.3,301.8 900,305C901.8,308.4 906.4,309.9 918.6,311C925.2,311.6 934.1,312.5 938.5,313C942.9,313.6 949.4,314 953,314C956.6,314 961.1,314.4 963,315C973.1,317.8 989.7,318.6 992.7,316.5Z"
                fill="#000"
                style={{ opacity: patchOpacity }}
              />
              <g className={styles.bandage} id="bandage" style={bandageStyle}>
                <g transform="rotate(9 952 300)">
                  <rect
                    x="878"
                    y="272"
                    width="150"
                    height="56"
                    rx="12"
                    fill="#f6f0fb"
                  />
                  <rect
                    x="926"
                    y="281"
                    width="54"
                    height="38"
                    rx="6"
                    fill="#e6daf2"
                  />
                  <g fill="#cdbbe0">
                    <circle cx="892" cy="288" r="2.6" />
                    <circle cx="904" cy="300" r="2.6" />
                    <circle cx="892" cy="312" r="2.6" />
                    <circle cx="1002" cy="288" r="2.6" />
                    <circle cx="1014" cy="300" r="2.6" />
                    <circle cx="1002" cy="312" r="2.6" />
                  </g>
                </g>
              </g>
            </g>
          </svg>
          <p className={styles.caption} id="pawcap" aria-live="polite">
            {caption}
          </p>
        </div>
      </div>
      <div className={styles.chapters}>
        <h2>Oscar&apos;s story</h2>
        <article
          ref={setChapterRef(0)}
          className={styles.chapter}
          data-cap="Oscar, found in 2004"
        >
          <p className={styles.year}>2004</p>
          <h3>Found in a restaurant&apos;s dumpster</h3>
          <p>
            Oscar was a fellow who began his young life in 2004 after being
            found in a restaurant&apos;s dumpster. Before that, well, we
            don&apos;t go there.
          </p>
          <figure className={styles.print}>
            <Image
              src="assets/oscar-success.webp"
              width="205"
              height="144"
              alt="Oscar sitting on a kitchen floor with a paper cup in his mouth"
            />
          </figure>
        </article>
        <article
          ref={setChapterRef(1)}
          className={styles.chapter}
          data-cap="Surgery, then the underwater treadmill"
        >
          <p className={styles.year}>Eight weeks old</p>
          <h3>Surgery, then the water</h3>
          <p>
            Oscar&apos;s body was shattered at only eight weeks old. His hind
            legs and hips required surgery, his jaw was broken, and he sustained
            spinal and nerve damage. After surgery Oscar went through physical
            rehabilitation, which included daily exercises and the underwater
            treadmill.
          </p>
          <figure className={styles.print}>
            <Image
              src="assets/oscar-treadmill.webp"
              width="226"
              height="158"
              alt="Oscar walking in the underwater treadmill"
            />
          </figure>
        </article>
        <article
          ref={setChapterRef(2)}
          className={styles.chapter}
          data-cap="Three good legs"
        >
          <p className={styles.year}>Rehabilitation</p>
          <h3>Three good legs</h3>
          <p>
            While Oscar made the best of what life gave him, he still could not
            stand and get around well. It was decided to amputate his right rear
            leg in hopes that he could balance and get around with his three
            good legs.
          </p>
          <figure className={styles.print}>
            <Image
              src="assets/oscar-smiling.webp"
              width="254"
              height="160"
              alt="Oscar lying on a tiled floor, smiling"
            />
          </figure>
        </article>
        <article
          ref={setChapterRef(3)}
          className={styles.chapter}
          data-cap="An early Christmas present"
        >
          <p className={styles.year}>Christmas</p>
          <h3>An early Christmas present</h3>
          <p>
            After many weeks of strengthening his back and left rear leg, Oscar
            received an early Christmas present: a cart that gave him new
            mobility.
          </p>
          <figure className={styles.print}>
            <Image
              src="assets/oscar-grass.webp"
              width="298"
              height="178"
              alt="Oscar standing on grass in his cart"
            />
          </figure>
        </article>
        <article
          ref={setChapterRef(4)}
          className={styles.chapter}
          data-cap="The bandage comes off"
        >
          <blockquote>
            He was a jolly, impish fellow who took life as it came and made the
            best of it.
          </blockquote>
          <p>
            Oscar is greatly missed. He remains the Foundation&apos;s
            inspiration and motivation to help other animals regain a happy
            outlook and enjoyment of life.
          </p>
        </article>
      </div>
    </section>
  );
});

export default Story;
