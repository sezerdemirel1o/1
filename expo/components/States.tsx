import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";

/** The shape of a list that is on its way. */
export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <View className="gap-item" accessibilityLabel="Yükleniyor">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="gap-stack rounded-card bg-card p-inset">
          <View className="h-[18px] w-2/3 rounded-control bg-muted" />
          <View className="h-[14px] w-full rounded-control bg-muted" />
          <View className="h-[14px] w-1/3 rounded-control bg-muted" />
        </View>
      ))}
    </View>
  );
}

export function Notice({ title, body, action }: { title: string; body?: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View className="items-center gap-stack px-margin py-pause">
      <Text className="text-center text-[17px] font-semibold text-foreground">{title}</Text>
      {body ? <Text className="text-center text-[15px] text-muted-foreground">{body}</Text> : null}
      {action ? (
        <Button className="mt-item px-6" onPress={action.onPress}>
          {action.label}
        </Button>
      ) : null}
    </View>
  );
}
