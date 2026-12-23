import { AppIcon } from "@/components";
import { ArrowNarrowRightIcon } from "pulsoicon-react";
import { useState } from "react";
import { Button, Flex, Heading, Link, SegmentedControl, Section, Text } from "@radix-ui/themes";
import { APP_NAME } from "nfx-ui/config";
import { useLoginWithEmail, useLoginWithPhone } from "nfx-ui/hooks";
import { LoginFormData, LoginWithPhoneFormData, useInitLoginForm, useInitLoginWithPhoneForm } from "nfx-ui/schemas";
import { FormProvider, SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { LoginChannel, LoginChannelEnum } from "@/enums";
import { routerEventEmitter } from "@/events/router";
import { LoginEmailController, LoginPasswordController, LoginPhoneController, LoginRememberController } from "@/features/account";
import { ROUTES } from "@/navigations";
import AuthChrome from "@/pages/Auth/shared/AuthChrome";
import AuthSplit from "@/pages/Auth/shared/AuthSplit";
import AccountRoster from "@/pages/Auth/shared/AccountRoster";
import { safeOr } from "@/utils";

import styles from "./s.module.css";

export default function LoginPage() {
  const { t } = useTranslation("pages.Account.Login");
  const emailForm = useInitLoginForm(t);
  const phoneForm = useInitLoginWithPhoneForm(t);
  const loginEmail = useLoginWithEmail();
  const loginPhone = useLoginWithPhone();
  const [channel, setChannel] = useState(LoginChannelEnum.EMAIL);

  const goSelect = () => routerEventEmitter.navigate({ to: ROUTES.SELECT_PROFILE, replace: true });

  const onEmail: SubmitHandler<LoginFormData> = async (data) => {
    await loginEmail.mutateAsync({
      email: data.email,
      password: data.password,
      rememberMe: safeOr(data.rememberMe, false),
    });
    goSelect();
  };

  const onPhone: SubmitHandler<LoginWithPhoneFormData> = async (data) => {
    await loginPhone.mutateAsync({
      phone: data.phone,
      password: data.password,
      rememberMe: safeOr(data.rememberMe, false),
    });
    goSelect();
  };

  const formTail = (pending: boolean) => (
    <>
      <LoginPasswordController />
      <LoginRememberController />
      <Button type="submit" size="3" loading={pending} className={styles.submit}>
        {t("form.submit")}
        <AppIcon icon={ArrowNarrowRightIcon} size={16} />
      </Button>
    </>
  );

  return (
    <AuthChrome>
      <AuthSplit aside={<AccountRoster kicker={t("brand.access", { name: APP_NAME })} title={t("brand.title")} footnote={t("heroFooter")} />}>
        <Flex direction="column" gap="6" width="100%">
          <Flex direction="column" gap="2" className="js-auth-item">
            <Text as="span" className={styles.kicker}>
              {t("form.welcomeBack")}
            </Text>
            <Heading as="h1" size="7" weight="bold" className={styles.title}>
              {t("form.title", { name: APP_NAME })}
            </Heading>
            <Text as="p" size="2" color="gray" className={styles.lede}>
              {t("form.subtitle")}
            </Text>
          </Flex>

          <Flex direction="column" gap="5" className="js-auth-item">
            <SegmentedControl.Root value={channel} onValueChange={(value) => setChannel(LoginChannel(value))} size="2" className={styles.channel}>
              <SegmentedControl.Item value={LoginChannelEnum.EMAIL}>{t("form.channelEmail")}</SegmentedControl.Item>
              <SegmentedControl.Item value={LoginChannelEnum.PHONE}>{t("form.channelPhone")}</SegmentedControl.Item>
            </SegmentedControl.Root>

            {channel === LoginChannelEnum.EMAIL ? (
              <FormProvider {...emailForm}>
                <Flex asChild direction="column" gap="4">
                  <form noValidate onSubmit={emailForm.handleSubmit(onEmail)}>
                    <LoginEmailController />
                    {formTail(loginEmail.isPending)}
                  </form>
                </Flex>
              </FormProvider>
            ) : (
              <FormProvider {...phoneForm}>
                <Flex asChild direction="column" gap="4">
                  <form noValidate onSubmit={phoneForm.handleSubmit(onPhone)}>
                    <LoginPhoneController />
                    {formTail(loginPhone.isPending)}
                  </form>
                </Flex>
              </FormProvider>
            )}
          </Flex>

          <Section size="1" pt="4" pb="0" className={`${styles.foot} js-auth-item`}>
            <Flex justify="between" align="center" gap="4">
              <Text as="p" size="2" color="gray">
                {t("promo.newTo", { name: APP_NAME })}
              </Text>
              <Link
                href={ROUTES.SIGNUP}
                size="2"
                weight="medium"
                onClick={(e) => {
                  e.preventDefault();
                  routerEventEmitter.navigate({ to: ROUTES.SIGNUP });
                }}
              >
                {t("promo.createAccount")}
              </Link>
            </Flex>
          </Section>
        </Flex>
      </AuthSplit>
    </AuthChrome>
  );
}
