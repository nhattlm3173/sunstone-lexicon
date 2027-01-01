import { Text } from "@/components/ui/typography";

export function PaperStapler() {
  return (
    <Text className="paper-stapler" aria-hidden="true">
      <Text className="paper-stapler-base" />
      <Text className="paper-stapler-arm">
        <Text className="paper-stapler-eye" />
      </Text>
    </Text>
  );
}
