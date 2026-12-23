import { AppIcon } from "@/components";
import { ArrowNarrowRightIcon } from "pulsoicon-react";
import { Box, Button, Flex, Grid, Heading, Link, Section, Text } from "@radix-ui/themes";
import { APP_NAME } from "nfx-ui/config";
import { AuthSignupPlatformEnum, LanguageEnum } from "nfx-ui/enums";
import { useSendVerificationCode, useSignupWithEmail } from "nfx-ui/hooks";
import { SignupFormData, useInitSignupForm } from "nfx-ui/schemas";
import { usePreferenceStore } from "nfx-ui/stores";
import { FormProvider, SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { ProgressStepStateEnum } from "@/enums";
import { routerEventEmitter } from "@/events/router";
import {
  SignupConfirmPasswordController,
  SignupEmailController,
  SignupPasswordController,
  SignupRememberController,
  SignupVerificationCodeController,
} from "@/features/account";
import { useSignupProgress } from "@/hooks";
import { ROUTES } from "@/navigations";
import AuthChrome from "@/pages/Auth/shared/AuthChrome";
import AuthSplit from "@/pages/Auth/shared/AuthSplit";
import AccountRoster from "@/pages/Auth/shared/AccountRoster";

import SignupStepper from "./SignupStepper";
import styles from "./s.module.css";

const stepState = (done: boolean, active: boolean) => (done ? ProgressStepStateEnum.DONE : active ? ProgressStepStateEnum.ACTIVE : ProgressStepStateEnum.PENDING);

export default function SignupPage() {
  const { t } = useTranslation("pages.Account.Signup");
  const form = useInitSignupForm(t);
  const signup = useSignupWithEmail();
  const sendCode = useSendVerificationCode({ successMsg: t("toasts.sendVerificationCodeSuccess") });
  const language = usePreferenceStore((s) => s.language);
  const { emailReady, verified, secured, email } = useSignupProgress(form.control);

  const onSubmit: SubmitHandler<SignupFormData> = async (data) => {
    await signup.mutateAsync({
      email: data.email,
      password: data.password,
      verificationCode: data.verificationCode,
      lang: language ?? LanguageEnum.EN,
      rememberMe: data.rememberMe ?? false,
      signupPlatform: AuthSignupPlatformEnum.NFXIDENTITY,
    });
    routerEventEmitter.navigate({ to: ROUTES.SELECT_PROFILE, replace: true });
  };

  const steps = [
    { n: "01", label: t("stepEmail"), state: stepState(emailReady, true) },
    { n: "02", label: t("stepCode"), state: stepState(verified, emailReady) },
    { n: "03", label: t("stepPassword"), state: stepState(secured, verified) },
  ];

  return (
    <AuthChrome>
      <AuthSplit aside={<AccountRoster kicker={t("brand.access", { name: APP_NAME })} title={t("brand.title")} footnote={t("issuanceHint")} />}>
        <Flex direction="column" gap="6" width="100%">
          <Flex direction="column" gap="2" className="js-auth-item">
            <Text as="span" className={styles.kicker}>
              {t("pageEyebrow")}
            </Text>
            <Heading as="h1" size="7" weight="bold" className={styles.title}>
              {t("pageTitle", { name: APP_NAME })}
            </Heading>
            <Text as="p" size="2" color="gray" className={styles.lede}>
              {t("pageSubtitle")}
            </Text>
          </Flex>

          <Box className="js-auth-item">
            <SignupStepper steps={steps} ariaLabel={t("title")} />
          </Box>

          <FormProvider {...form}>
            <Flex asChild direction="column" gap="4" className="js-auth-item">
              <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
                <SignupEmailController helperText={t("emailHint")} />
                <SignupVerificationCodeController
                  action={
                    <Button
                      type="button"
                      size="3"
                      variant="outline"
                      loading={sendCode.isPending}
                      disabled={!email}
                      onClick={() => email && sendCode.mutate({ email, lang: language ?? LanguageEnum.EN })}
                      className={styles.sendCode}
                    >
                      {t("sendCode")}
                    </Button>
                  }
                />
                <Grid columns="2" gap="3">
                  <SignupPasswordController />
                  <SignupConfirmPasswordController />
                </Grid>
                <SignupRememberController />
                <Button type="submit" size="3" loading={signup.isPending} className={styles.submit}>
                  {t("submit")}
                  <AppIcon icon={ArrowNarrowRightIcon} size={16} />
                </Button>
              </form>
            </Flex>
          </FormProvider>

          <Section size="1" pt="4" pb="0" className={`${styles.foot} js-auth-item`}>
            <Flex justify="between" align="center" gap="3">
              <Text as="p" size="2" color="gray">
                {t("hasAccount")}
              </Text>
              <Link
                href={ROUTES.LOGIN}
                size="2"
                weight="medium"
                onClick={(e) => {
                  e.preventDefault();
                  routerEventEmitter.navigate({ to: ROUTES.LOGIN });
                }}
              >
                {t("signIn")}
              </Link>
            </Flex>
          </Section>
        </Flex>
      </AuthSplit>
    </AuthChrome>
  );
}
