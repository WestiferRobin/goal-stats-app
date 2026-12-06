import HomeView from "@/features/home/views/home-view";
import { AccountControls } from "@/features/auth/components/account-controls";

export default function HomePage() {
  return <HomeView accountControls={<AccountControls />} />;
}