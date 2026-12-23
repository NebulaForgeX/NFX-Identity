import type { Profile } from "nfx-ui/types";

import { AppIcon } from "@/components";
import { RightChevron, ShieldCheck, UsersIcon } from "pulsoicon-react";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Avatar, Badge, Card, Container, Flex, Section, Skeleton, Spinner, Text } from "@radix-ui/themes";
import gsap from "gsap";
import { ProfileKindEnum } from "nfx-ui/enums";
import { useTranslation } from "react-i18next";

import { buildImageUrl, resolveAccountDisplayName, resolveAccountInitial, safeArray } from "@/utils";

import styles from "./s.module.css";

gsap.registerPlugin(useGSAP);

const SKELETON_ROWS = 2;

export type ProfileGroupItem = Profile.Response.ForgerProfileItem | Profile.Response.AuthorityProfileItem;

export type ProfileGroupProps = {
  kind: ProfileKindEnum;
  items: ProfileGroupItem[];
  loading: boolean;
  /** Profile currently being entered; every row is locked while it is set. */
  pendingProfileId: string | undefined;
  onEnter: (profileId: string, kind: ProfileKindEnum) => void;
};

export default function ProfileGroup({ kind, items, loading, pendingProfileId, onEnter }: ProfileGroupProps) {
  const { t } = useTranslation("pages.Account.SelectProfile");
  const rootRef = useRef<HTMLDivElement>(null);
  const isAuthority = kind === ProfileKindEnum.AUTHORITY;

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".js-profile-row", { autoAlpha: 0, y: 6, duration: 0.35, stagger: 0.04, ease: "power2.out", clearProps: "opacity,visibility,transform" });
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [items.length] },
  );

  const renderBody = () => {
    if (loading) {
      return Array.from({ length: SKELETON_ROWS }, (_, index) => <Skeleton key={index} height="var(--space-9)" />);
    }
    if (items.length === 0) {
      return (
        <Section size="1" py="3" className={styles.empty}>
          <Container px="3">
            <Text as="p" size="1" color="gray">
              {t(`empty.${kind}`)}
            </Text>
          </Container>
        </Section>
      );
    }
    return items.map((profile) => {
      const roles: string[] = "authorityRoles" in profile ? safeArray(profile.authorityRoles) : safeArray(profile.forgerRoles);
      const pending = pendingProfileId === profile.profileId;
      return (
        <Card key={profile.profileId} asChild size="1" className={`${styles.row} js-profile-row`}>
          <button type="button" disabled={Boolean(pendingProfileId)} onClick={() => onEnter(profile.profileId, kind)}>
            <Flex align="center" gap="3">
              <Avatar
                size="2"
                radius="none"
                fallback={resolveAccountInitial(profile.displayName, profile.profileId)}
                src={profile.avatarImageId ? buildImageUrl(profile.avatarImageId) : undefined}
              />
              <Flex direction="column" gap="1" minWidth="0" flexGrow="1">
                <Text size="2" weight="bold" truncate>
                  {resolveAccountDisplayName(profile.displayName, profile.profileId)}
                </Text>
                <Flex align="center" gap="2" minWidth="0">
                  <Text size="1" className={styles.profileId}>
                    {profile.profileId}
                  </Text>
                  {roles.map((role) => (
                    <Badge key={role} variant="outline" size="1">
                      {t(`roles.${role}`, { defaultValue: role })}
                    </Badge>
                  ))}
                </Flex>
              </Flex>
              {pending ? <Spinner size="2" /> : <AppIcon icon={RightChevron} size={16} />}
            </Flex>
          </button>
        </Card>
      );
    });
  };

  return (
    <Flex ref={rootRef} direction="column" gap="2">
      <Flex align="center" justify="between" gap="3">
        <Flex align="center" gap="2">
          <AppIcon icon={isAuthority ? ShieldCheck : UsersIcon} size={14} />
          <Text as="span" className={styles.kind}>
            {t(`kind.${kind}`)}
          </Text>
          {!loading && (
            <Badge variant="outline" size="1" color="gray">
              {items.length}
            </Badge>
          )}
        </Flex>
        <Text size="1" color="gray">
          {t(`kindHint.${kind}`)}
        </Text>
      </Flex>
      {renderBody()}
    </Flex>
  );
}
