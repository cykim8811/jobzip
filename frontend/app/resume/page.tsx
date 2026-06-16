import { Resume } from "@/components/Resume";
import { SignInGate } from "@/components/SignInGate";

export default function ResumePage() {
  return (
    <SignInGate title="이력 정리">
      <Resume />
    </SignInGate>
  );
}
