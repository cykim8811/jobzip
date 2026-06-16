import { Landing } from "@/components/Landing";

export default function HomePage() {
  // 정적으로 프리렌더되는 랜딩. CTA(시작하기/로그인 상태)는 Landing 내부에서
  // 클라이언트로 처리한다.
  return <Landing />;
}
