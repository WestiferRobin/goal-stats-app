import PredictionsView from "@/features/predictions/views/predictions-view";
import { AccountControls } from "@/features/auth/components/account-controls";

export default function PredictionsPage() {
  return <PredictionsView accountControls={<AccountControls />} />;
}