import { Text } from "@/components/ui/typography";

export function PaperStapler({ lime = false }: { lime?: boolean }) {
  return (
    <Text className={`paper-stapler${lime ? " paper-stapler-lime" : ""}`} aria-hidden="true">
      <Text className="paper-stapler-base" />
      <Text className="paper-stapler-arm">
        <Text className="paper-stapler-eye" />
      </Text>
    </Text>
  );
}
