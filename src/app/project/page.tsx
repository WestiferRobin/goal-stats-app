import ProjectView from "@/features/project/views/project-view";
import { AccountControls } from "@/features/auth/components/account-controls";

export default function ProjectPage() {
  return <ProjectView accountControls={<AccountControls />} />;
}