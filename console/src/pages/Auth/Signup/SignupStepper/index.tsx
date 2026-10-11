import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Flex, Text } from "@radix-ui/themes";
import gsap from "gsap";

import { ProgressStepStateEnum } from "@/enums";

import styles from "./s.module.css";

gsap.registerPlugin(useGSAP);

export type SignupStep = {
  n: string;
  label: string;
  hint?: string;
  state: ProgressStepStateEnum;
};

/** Inline step chips. The active chip is filled; completed chips keep the accent mark. */
export default function SignupStepper({ steps, ariaLabel }: { steps: SignupStep[]; ariaLabel: string }) {
  const rootRef = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".js-step", { autoAlpha: 0, y: 8, duration: 0.35, stagger: 0.07, ease: "power2.out", clearProps: "opacity,visibility,transform" });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <Flex asChild align="stretch" gap="2" width="100%">
      <ol ref={rootRef} aria-label={ariaLabel} className={styles.steps}>
        {steps.map((step) => (
          <Flex key={step.n} asChild align="center" gap="2" flexGrow="1" minWidth="0">
            <li data-state={step.state} aria-current={step.state === ProgressStepStateEnum.ACTIVE ? "step" : undefined} className={`${styles.step} js-step`}>
              <Text as="span" className={styles.mark}>
                {step.n}
              </Text>
              <Text as="span" size="2" weight="medium" truncate>
                {step.label}
              </Text>
            </li>
          </Flex>
        ))}
      </ol>
    </Flex>
  );
}
