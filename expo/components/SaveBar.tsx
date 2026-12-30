import { useState } from "react";
import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";

interface SaveBarProps {
  saving: boolean;
  problem: string | null;
  onSave: () => void;
  /** Present on an existing item. The first tap asks, the second deletes. */
  onDelete?: () => void;
  deleteLabel?: string;
}

export function SaveBar({ saving, problem, onSave, onDelete, deleteLabel = "Sil" }: SaveBarProps) {
  const [asking, setAsking] = useState(false);
  return (
    <View className="gap-item">
      {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
      <Button disabled={saving} className={saving ? "opacity-60" : undefined} onPress={onSave}>
        {saving ? "Kaydediliyor…" : "Kaydet"}
      </Button>
      {onDelete ? (
        asking ? (
          <View className="flex-row gap-stack">
            <Button variant="tinted" className="flex-1" onPress={() => setAsking(false)}>
              Vazgeç
            </Button>
            <Button className="flex-1 bg-destructive active:bg-destructive/90" disabled={saving} onPress={onDelete}>
              Evet, sil
            </Button>
          </View>
        ) : (
          <Button variant="ghost" onPress={() => setAsking(true)}>
            {deleteLabel}
          </Button>
        )
      ) : null}
    </View>
  );
}
