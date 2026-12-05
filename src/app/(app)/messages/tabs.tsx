import Link from "next/link";
import { leaderUnread, unreadAnswers } from "@/lib/conversations";
import { unreadAnnouncements } from "@/lib/member-inbox";
import { pendingScheduled } from "@/lib/scheduled-messages";

/** A leader's Messages tabs: Inbox, Sent, Scheduled (messages still to go out) and My messages. */
export function MessagesTabs({ viewerId, active }: { viewerId: number; active: "inbox" | "sent" | "scheduled" | "mine" }) {
  const unread = leaderUnread(viewerId);
  const mine = unreadAnswers(viewerId) + unreadAnnouncements(viewerId);
  const scheduled = pendingScheduled(viewerId).length;
  return (
    <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl bg-surface-2 p-1">
      {(
        [
          ["inbox", "/messages", `Inbox${unread ? ` (${unread})` : ""}`],
          ["sent", "/messages?tab=sent", "Sent"],
          ["scheduled", "/messages/scheduled", `🕒 Scheduled${scheduled ? ` (${scheduled})` : ""}`],
          ["mine", "/messages?tab=mine", `My messages${mine ? ` (${mine})` : ""}`],
        ] as const
      ).map(([key, href, label]) => (
        <Link key={key} href={href} className={`flex-1 shrink-0 rounded-lg px-3 py-2 text-center text-sm font-medium whitespace-nowrap ${active === key ? "bg-surface text-text shadow-sm" : "text-muted hover:text-text"}`}>
          {label}
        </Link>
      ))}
    </div>
  );
}
