import AnalyticsView from "@/features/analytics/views/analytics-view";
import { AccountControls } from "@/features/auth/components/account-controls";

export default function AnalyticsPage() {
  return <AnalyticsView accountControls={<AccountControls />} />;
}