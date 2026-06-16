import { Materials } from "@/components/Materials";
import { SignInGate } from "@/components/SignInGate";

export default function MaterialsPage() {
  return (
    <SignInGate title="자료함">
      <Materials />
    </SignInGate>
  );
}
