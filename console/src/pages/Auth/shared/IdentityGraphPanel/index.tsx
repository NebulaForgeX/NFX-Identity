import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Box, Container, Flex, Section, Text } from "@radix-ui/themes";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { APP_NAME } from "nfx-ui/config";

import { LINKED_PRODUCTS } from "@/constants";

import styles from "./s.module.css";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

const VIEW_WIDTH = 560;
const VIEW_HEIGHT = 300;
const ACCOUNT = { x: 40, y: 122, width: 168, height: 56 };
const PRODUCT = { x: 392, width: 128, height: 40 };
const PRODUCT_ROWS = [60, 150, 240];

export type IdentityGraphPanelProps = {
  kicker: string;
  title: string;
  footnote: string;
};

/** Desktop aside of the identity gate: one Account fanning out to every linked product. */
export default function IdentityGraphPanel({ kicker, title, footnote }: IdentityGraphPanelProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const originX = ACCOUNT.x + ACCOUNT.width;
  const originY = ACCOUNT.y + ACCOUNT.height / 2;

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.5, defaults: { ease: "power3.out" } });
        tl.from(".js-graph-copy", { autoAlpha: 0, y: 8, duration: 0.45, stagger: 0.08, clearProps: "opacity,visibility,transform" })
          .from(".js-graph-account", { autoAlpha: 0, scale: 0.92, transformOrigin: "50% 50%", duration: 0.45 }, "-=0.2")
          .fromTo(".js-graph-link", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.7, stagger: 0.12, ease: "power2.inOut" }, "-=0.1")
          .from(".js-graph-product", { autoAlpha: 0, x: -8, duration: 0.4, stagger: 0.12 }, "<0.35");
        gsap.fromTo(".js-graph-pulse", { scale: 1, opacity: 0.55 }, { scale: 1.35, opacity: 0, transformOrigin: "50% 50%", duration: 2.2, ease: "power1.out", repeat: -1 });
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <Section ref={rootRef} size="1" py="8" height="100%" className={styles.panel}>
      <Container size="3" px="8" height="100%">
        <Flex direction="column" justify="center" gap="6" height="100%">
          <Flex direction="column" gap="3">
            <Text as="span" className={`${styles.kicker} js-graph-copy`}>
              {kicker}
            </Text>
            <Text as="p" size="8" weight="bold" className={`${styles.title} js-graph-copy`}>
              {title}
            </Text>
          </Flex>

          <Box className={`${styles.sheet} js-graph-copy`}>
            <svg viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} className={styles.graph} role="presentation">
              {PRODUCT_ROWS.map((y) => (
                <path
                  key={`link-${y}`}
                  className={`${styles.link} js-graph-link`}
                  d={`M ${originX} ${originY} C ${originX + 96} ${originY}, ${PRODUCT.x - 96} ${y}, ${PRODUCT.x} ${y}`}
                />
              ))}

              <g className="js-graph-account">
                <rect className={`${styles.pulse} js-graph-pulse`} x={ACCOUNT.x} y={ACCOUNT.y} width={ACCOUNT.width} height={ACCOUNT.height} rx="10" />
                <rect className={styles.account} x={ACCOUNT.x} y={ACCOUNT.y} width={ACCOUNT.width} height={ACCOUNT.height} rx="10" />
                <circle className={styles.accountDot} cx={ACCOUNT.x + 22} cy={originY} r="5" />
                <text className={styles.accountLabel} x={ACCOUNT.x + 38} y={originY + 5}>
                  {APP_NAME}
                </text>
                <circle className={styles.port} cx={originX} cy={originY} r="4" />
              </g>

              {LINKED_PRODUCTS.map((name, index) => {
                const y = PRODUCT_ROWS[index];
                return (
                  <g key={name} className="js-graph-product">
                    <circle className={styles.port} cx={PRODUCT.x} cy={y} r="4" />
                    <rect className={styles.product} x={PRODUCT.x + 10} y={y - PRODUCT.height / 2} width={PRODUCT.width} height={PRODUCT.height} rx="8" />
                    <text className={styles.productLabel} x={PRODUCT.x + 26} y={y + 5}>
                      {name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </Box>

          <Section size="1" pt="4" pb="0" className={`${styles.foot} js-graph-copy`}>
            <Text as="p" size="2" color="gray">
              {footnote}
            </Text>
          </Section>
        </Flex>
      </Container>
    </Section>
  );
}
