import { Flex, Heading, Section, Text } from "@radix-ui/themes";
import { APP_NAME } from "nfx-ui/config";
import { ProfileKindEnum } from "nfx-ui/enums";
import { useCreateAuthorityProfile, useCreateForgerProfile, useListProfiles, useSelectProfile } from "nfx-ui/hooks";
import { useTranslation } from "react-i18next";

import { routerEventEmitter } from "@/events/router";
import { ROUTES } from "@/navigations";
import AuthChrome from "@/pages/Auth/shared/AuthChrome";
import AuthSplit from "@/pages/Auth/shared/AuthSplit";
import AccountRoster from "@/pages/Auth/shared/AccountRoster";
import { safeArray } from "@/utils";

import CreateProfileForm, { type CreateProfileValues } from "./CreateProfileForm";
import ProfileGroup from "./ProfileGroup";
import styles from "./s.module.css";

export default function SelectProfilePage() {
  const { t } = useTranslation("pages.Account.SelectProfile");
  const selectProfile = useSelectProfile({
    switchingMsg: t("switching"),
    onCommit: () => {
      routerEventEmitter.navigate({ to: ROUTES.HOME, replace: true });
    },
  });
  const createForger = useCreateForgerProfile();
  const createAuthority = useCreateAuthorityProfile();
  const communityProfiles = useListProfiles(ProfileKindEnum.COMMUNITY);
  const authorityProfiles = useListProfiles(ProfileKindEnum.AUTHORITY);

  const pendingProfileId = selectProfile.isPending ? selectProfile.variables?.profileId : undefined;

  const enter = async (profileId: string, kind: ProfileKindEnum) => {
    await selectProfile.mutateAsync({ profileId, kind });
  };

  const create = async ({ displayName, kind, profileLanguage }: CreateProfileValues) => {
    const created =
      kind === ProfileKindEnum.AUTHORITY
        ? await createAuthority.mutateAsync({ displayName, profileLanguage })
        : await createForger.mutateAsync({ displayName, profileLanguage });
    await enter(created.profileId, kind);
  };

  return (
    <AuthChrome>
      <AuthSplit aside={<AccountRoster kicker={t("brand.access", { name: APP_NAME })} title={t("brand.title")} footnote={t("heroFooter")} />}>
        <Flex direction="column" gap="6" width="100%">
          <Flex direction="column" gap="2" className="js-auth-item">
            <Text as="span" className={styles.kicker}>
              {t("eyebrow")}
            </Text>
            <Heading as="h1" size="7" weight="bold" className={styles.title}>
              {t("title")}
            </Heading>
            <Text as="p" size="2" color="gray" className={styles.lede}>
              {t("subtitle")}
            </Text>
          </Flex>

          <Flex direction="column" gap="5" className="js-auth-item">
            <ProfileGroup
              kind={ProfileKindEnum.COMMUNITY}
              items={safeArray(communityProfiles.data?.items)}
              loading={communityProfiles.isLoading}
              pendingProfileId={pendingProfileId}
              onEnter={(profileId, kind) => void enter(profileId, kind)}
            />
            <ProfileGroup
              kind={ProfileKindEnum.AUTHORITY}
              items={safeArray(authorityProfiles.data?.items)}
              loading={authorityProfiles.isLoading}
              pendingProfileId={pendingProfileId}
              onEnter={(profileId, kind) => void enter(profileId, kind)}
            />
          </Flex>

          <Section size="1" pt="5" pb="0" className={`${styles.foot} js-auth-item`}>
            <CreateProfileForm pending={createForger.isPending || createAuthority.isPending} onCreate={create} />
          </Section>
        </Flex>
      </AuthSplit>
    </AuthChrome>
  );
}
