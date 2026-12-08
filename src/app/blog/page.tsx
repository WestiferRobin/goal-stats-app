import BlogView from "@/features/blog/views/blog-view";
import { AccountControls } from "@/features/auth/components/account-controls";

export default function BlogPage() {
  return <BlogView accountControls={<AccountControls />} />;
}