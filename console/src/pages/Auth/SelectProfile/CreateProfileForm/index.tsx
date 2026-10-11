import type { FormEvent } from "react";

import { useId, useState } from "react";
import { Button, Flex, Grid, Select, Text, TextField } from "@radix-ui/themes";
import { Language, LanguageEnum, ProfileKind, ProfileKindEnum } from "nfx-ui/enums";
import { useTranslation } from "react-i18next";

import styles from "./s.module.css";

export type CreateProfileValues = {
  displayName: string;
  kind: ProfileKindEnum;
  profileLanguage: LanguageEnum;
};

export type CreateProfileFormProps = {
  pending: boolean;
  onCreate: (values: CreateProfileValues) => Promise<void>;
};

export default function CreateProfileForm({ pending, onCreate }: CreateProfileFormProps) {
  const { t } = useTranslation("pages.Account.SelectProfile");
  const fieldId = useId();
  const [displayName, setDisplayName] = useState("");
  const [kind, setKind] = useState(ProfileKindEnum.COMMUNITY);
  const [profileLanguage, setProfileLanguage] = useState(LanguageEnum.EN);
  const trimmed = displayName.trim();

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmed) return;
    await onCreate({ displayName: trimmed, kind, profileLanguage });
    setDisplayName("");
  };

  return (
    <Flex asChild direction="column" gap="3">
      <form onSubmit={onSubmit}>
        <Text as="p" className={styles.title}>
          {t("create.title")}
        </Text>
        <Flex direction="column" gap="1">
          <Text as="label" htmlFor={`${fieldId}-name`} size="1" weight="medium" color="gray">
            {t("create.displayName")}
          </Text>
          <TextField.Root id={`${fieldId}-name`} size="2" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={t("create.displayName")} />
        </Flex>
        <Grid columns="2" gap="3">
          <Flex direction="column" gap="1">
            <Text as="label" htmlFor={`${fieldId}-kind`} size="1" weight="medium" color="gray">
              {t("create.kind")}
            </Text>
            <Select.Root value={kind} onValueChange={(value) => setKind(ProfileKind(value))}>
              <Select.Trigger id={`${fieldId}-kind`} className={styles.trigger} />
              <Select.Content>
                <Select.Item value={ProfileKindEnum.COMMUNITY}>{t("kind.community")}</Select.Item>
                <Select.Item value={ProfileKindEnum.AUTHORITY}>{t("kind.authority")}</Select.Item>
              </Select.Content>
            </Select.Root>
          </Flex>
          <Flex direction="column" gap="1">
            <Text as="label" htmlFor={`${fieldId}-language`} size="1" weight="medium" color="gray">
              {t("create.language")}
            </Text>
            <Select.Root value={profileLanguage} onValueChange={(value) => setProfileLanguage(Language(value))}>
              <Select.Trigger id={`${fieldId}-language`} className={styles.trigger} />
              <Select.Content>
                <Select.Item value={LanguageEnum.EN}>English</Select.Item>
                <Select.Item value={LanguageEnum.ZH}>中文</Select.Item>
                <Select.Item value={LanguageEnum.FR}>Français</Select.Item>
              </Select.Content>
            </Select.Root>
          </Flex>
        </Grid>
        <Button type="submit" size="2" variant="outline" disabled={!trimmed} loading={pending} className={styles.submit}>
          {t("create.submit")}
        </Button>
      </form>
    </Flex>
  );
}
