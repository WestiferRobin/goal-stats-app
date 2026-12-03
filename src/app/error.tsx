"use client";

import { Button } from "@/components/ui/button";
import { Feedback } from "@/components/ui/feedback";

export default function ErrorBoundary({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="p-8">
      <h1>GoalStats could not display this page</h1>
      <Feedback role="alert">An unexpected problem occurred. Please try again.</Feedback>
      <Button type="button" variant="primary" onClick={retry}>Try again</Button>
    </main>
  );
}
