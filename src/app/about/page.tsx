import AboutView from "@/features/about/views/about-view";
import { AccountControls } from "@/features/auth/components/account-controls";

export default function AboutPage() {
  return <AboutView accountControls={<AccountControls />} />;
}