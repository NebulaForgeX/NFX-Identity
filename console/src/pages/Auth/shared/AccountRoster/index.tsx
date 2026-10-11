import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Flex, Text } from "@radix-ui/themes";
import gsap from "gsap";

import { LINKED_PRODUCTS } from "@/constants";

import styles from "./s.module.css";

gsap.registerPlugin(useGSAP);

export type AccountRosterProps = {
  kicker: string;
  title: string;
  footnote: string;
};

/** Full-height account column: one Account, then every linked product as a roster row. */
export default function AccountRoster({ kicker, title, footnote }: AccountRosterProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(".js-roster-title", { autoAlpha: 0, y: 18, duration: 0.55, clearProps: "opacity,visibility,transform" })
          .from(".js-roster-row", { autoAlpha: 0, x: -32, duration: 0.45, stagger: 0.09, clearProps: "opacity,visibility,transform" }, "-=0.25")
          .from(".js-roster-foot", { autoAlpha: 0, duration: 0.4, clearProps: "opacity,visibility" }, "-=0.15");
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <Flex ref={rootRef} direction="column" px="8" py="8" className={styles.stage}>
      <Flex direction="column" gap="3" className="js-roster-title">
        <Text as="span" className={styles.kicker}>
          {kicker}
        </Text>
        <Text as="p" className={styles.title}>
          {title}
        </Text>
      </Flex>

      <Flex direction="column" justify="center" flexGrow="1" py="6">
        {LINKED_PRODUCTS.map((name, index) => (
          <Flex key={name} align="baseline" justify="between" gap="4" className={`${styles.row} js-roster-row`}>
            <Text as="span" className={styles.index}>
              {String(index + 1).padStart(2, "0")}
            </Text>
            <Text as="span" className={styles.name}>
              {name}
            </Text>
          </Flex>
        ))}
      </Flex>

      <Text as="p" className={`${styles.foot} js-roster-foot`}>
        {footnote}
      </Text>
    </Flex>
  );
}
