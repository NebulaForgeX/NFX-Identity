import type { ReactNode } from "react";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Container, Flex, Grid, Section } from "@radix-ui/themes";
import gsap from "gsap";

import styles from "./s.module.css";

gsap.registerPlugin(useGSAP);

export type AuthSplitProps = {
  /** Desktop-only identity panel. */
  aside: ReactNode;
  children: ReactNode;
};

/** Login / signup body inside `AuthChrome`: form column on the left, identity panel on the right (≥1024px). */
export default function AuthSplit({ aside, children }: AuthSplitProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(".js-auth-item", { autoAlpha: 0, y: 8, duration: 0.45, stagger: 0.05, clearProps: "opacity,visibility,transform" }).fromTo(
          ".js-auth-aside",
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power4.inOut", clearProps: "clipPath" },
          0.1,
        );
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <Grid ref={rootRef} columns={{ initial: "minmax(0, 1fr)", md: "minmax(0, 5fr) minmax(0, 7fr)" }} rows="minmax(0, 1fr)" width="100%" height="100%">
      <Flex direction="column" minHeight="0" overflow="auto">
        <Flex direction="column" flexGrow="1" className={styles.centered}>
          <Container size="1" px="6" width="100%">
            <Section size="1" py="7">
              {children}
            </Section>
          </Container>
        </Flex>
      </Flex>

      <Flex asChild display={{ initial: "none", md: "flex" }} direction="column" minHeight="0" minWidth="0" overflow="hidden" className={`${styles.aside} js-auth-aside`}>
        <aside aria-hidden>{aside}</aside>
      </Flex>
    </Grid>
  );
}
