import { Heading } from "@/components/ui/typography";
import { ArrowRight } from "lucide-react";
import { ActionLink } from "@/components/action-link";
import { EmptyState } from "@/components/empty-state";
import { SignedInPage } from "@/components/signed-in-page";
import type { getHomeStats } from "../lib/get-home-stats";
import { DashboardShortcuts } from "./dashboard-shortcuts";
import { DashboardSummary } from "./dashboard-summary";
import { DashboardTickets } from "./dashboard-tickets";
import { GuestHome } from "./guest-home";

type Props = {
  email?: string;
  loggedIn: boolean;
  configured: boolean;
} & ReturnType<typeof getHomeStats>;

export function HomeView({ email, loggedIn, configured, tickets, ...stats }: Props) {
  if (!loggedIn) return <GuestHome configured={configured} />;

  return (
    <SignedInPage email={email} current="home" navigationKey="/" layout="container" className="home-main dashboard-desk">
      <Heading as="h1" variant="kicker">Tổng quan</Heading>
      {stats.wordCount === 0 ? (
        <EmptyState title="Chưa có từ vựng để học" action={<ActionLink href="/demo">Xem thử bài học <ArrowRight aria-hidden="true" /></ActionLink>}>
          Bạn có thể luyện với từ mẫu trong khi chờ bộ từ.
        </EmptyState>
      ) : <>
        <DashboardSummary {...stats} topicCount={tickets.length} />
        <DashboardTickets tickets={tickets.slice(0, 5)} />
        <DashboardShortcuts />
      </>}
    </SignedInPage>
  );
}
