import type { ReactNode } from "react";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Box, Container, Flex, Grid, Section } from "@radix-ui/themes";
import gsap from "gsap";

import styles from "./s.module.css";

gsap.registerPlugin(useGSAP);

export type AuthSplitProps = {
  /** Account roster. Full height on the left from 1024px, stacked above the form below that. */
  aside: ReactNode;
  children: ReactNode;
};

/** Identity gate inside `AuthChrome`: roster on the left, form on the right (≥1024px). */
export default function AuthSplit({ aside, children }: AuthSplitProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".js-auth-item", {
          autoAlpha: 0,
          x: 18,
          duration: 0.45,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "opacity,visibility,transform",
        });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <Grid
      ref={rootRef}
      columns={{ initial: "minmax(0, 1fr)", md: "minmax(0, 8fr) minmax(22rem, 5fr)" }}
      rows={{ initial: "auto minmax(0, 1fr)", md: "minmax(0, 1fr)" }}
      flexGrow="1"
      minHeight="0"
      width="100%"
      className={styles.frame}
    >
      <Flex asChild direction="column" minHeight="0" minWidth="0" className={styles.stageSlot}>
        <aside>{aside}</aside>
      </Flex>

      <Flex direction="column" minHeight="0" overflow="auto" className={styles.form}>
        <Box width="100%">
          <Container size="1" px="6">
            <Section size="1" py="7">
              {children}
            </Section>
          </Container>
        </Box>
      </Flex>
    </Grid>
  );
}
