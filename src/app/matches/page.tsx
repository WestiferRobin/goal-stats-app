"use client";

import MatchesView from "@/features/matches/views/matches-view";
import { AccountControls } from "@/features/auth/components/account-controls";

export default function MatchesPage() {
  return <MatchesView accountControls={<AccountControls />} />;
}