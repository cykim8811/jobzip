import { SignInGate } from "@/components/SignInGate";
import { Write } from "@/components/Write";

export default function WritePage() {
  return (
    <SignInGate title="자소서 쓰기">
      <Write />
    </SignInGate>
  );
}
