import TeamsView from "@/features/teams/views/teams-view";
import { AccountControls } from "@/features/auth/components/account-controls";

export default function TeamsPage() {
  return <TeamsView accountControls={<AccountControls />} />;
}