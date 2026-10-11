import type { ReactNode, Ref } from "react";

import { Flex } from "@radix-ui/themes";
import { normalizeVerificationCode } from "nfx-ui/utils";
import { unstable_OneTimePasswordField as OneTimePasswordField } from "radix-ui";

import styles from "./s.module.css";

const DEFAULT_SLOT_COUNT = 6;

export type VerificationCodeOtpProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  slotCount?: number;
  name?: string;
  hiddenInputRef?: Ref<HTMLInputElement>;
  labelId?: string;
  errorId?: string;
  showError?: boolean;
  trailing?: ReactNode;
};

/** Radix OTP with lowercase-in / uppercase-out and backend alphabet filtering. */
export function VerificationCodeOtp({
  value,
  onChange,
  onBlur,
  disabled = false,
  slotCount = DEFAULT_SLOT_COUNT,
  name,
  hiddenInputRef,
  labelId,
  errorId,
  showError = false,
  trailing,
}: VerificationCodeOtpProps) {
  const code = normalizeVerificationCode(value, slotCount);

  const handleValueChange = (next: string) => {
    onChange(normalizeVerificationCode(next, slotCount));
  };

  return (
    <OneTimePasswordField.Root className={styles.root} value={code} onValueChange={handleValueChange} validationType="alphanumeric" disabled={disabled} name={name}>
      <Flex
        gap="2"
        width="100%"
        minWidth="0"
        role="group"
        aria-labelledby={labelId}
        aria-invalid={showError ? true : undefined}
        aria-describedby={showError ? errorId : undefined}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Nullable<Node>)) {
            onBlur?.();
          }
        }}
      >
        {Array.from({ length: slotCount }, (_, index) => (
          <Flex key={index} className={showError ? `${styles.slot} ${styles.slotError}` : styles.slot}>
            <OneTimePasswordField.Input
              index={index}
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className={styles.slotInput}
            />
          </Flex>
        ))}
      </Flex>
      {hiddenInputRef ? <OneTimePasswordField.HiddenInput ref={hiddenInputRef} /> : null}
      {trailing}
    </OneTimePasswordField.Root>
  );
}

export default VerificationCodeOtp;
