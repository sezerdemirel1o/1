import type { TextInputProps } from "react-native";
import { View } from "react-native";

import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";

interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string | null;
}

export function Field({ label, hint, error, multiline, ...props }: FieldProps) {
  return (
    <View className="gap-stack">
      <Text className="text-[15px] font-semibold text-foreground">{label}</Text>
      <Input
        accessibilityLabel={label}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        className={multiline ? "min-h-[96px]" : undefined}
        {...props}
      />
      {error ? <Text className="text-[13px] text-destructive">{error}</Text> : null}
      {!error && hint ? <Text className="text-[13px] text-muted-foreground">{hint}</Text> : null}
    </View>
  );
}
