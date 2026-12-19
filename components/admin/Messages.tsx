"use client";

import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ContactMessage } from "@/lib/content-schema";
import { cn } from "@/lib/utils";
import { Panel } from "./ui";

export function MessagesSection({ messages, setMessages }: { messages: ContactMessage[]; setMessages: (fn: (m: ContactMessage[]) => ContactMessage[]) => void }) {
  const markRead = async (m: ContactMessage, read: boolean) => {
    setMessages((all) => all.map((x) => (x.id === m.id ? { ...x, read } : x)));
    const res = await fetch("/api/admin/messages", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: m.id, read }) });
    if (!res.ok) toast.error("Couldn't update the message. Refresh and try again.");
  };
  const remove = async (m: ContactMessage) => {
    if (!window.confirm(`Delete the message from ${m.name}? This can't be undone.`)) return;
    const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(m.id)}`, { method: "DELETE" });
    if (!res.ok) return toast.error("Couldn't delete the message. Refresh and try again.");
    setMessages((all) => all.filter((x) => x.id !== m.id));
    toast.success("Message deleted");
  };

  return (
    <Panel title="Inbox" description="Messages sent through the contact form. Replying opens your email app.">
      {messages.length === 0 ? (
        <p className="py-6 text-center text-[15px] text-[#6b5b4f]">No messages yet. When someone writes to you from the site, it lands here.</p>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={cn("rounded-2xl p-4 ring-1 sm:p-5", m.read ? "bg-white/50 ring-ink/10" : "bg-white ring-orange/60")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-display text-[17px] font-bold text-ink">
                    {!m.read && <span className="size-2 rounded-full bg-orange" aria-label="Unread" />}
                    {m.name}
                  </p>
                  <a href={`mailto:${m.email}`} className="break-all text-[14px] text-[#6b5b4f] underline-offset-2 hover:underline">
                    {m.email}
                  </a>
                </div>
                <time className="text-[13px] text-[#6b5b4f]" dateTime={m.createdAt}>
                  {new Date(m.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </time>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-ink">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`}
                  onClick={() => !m.read && markRead(m, true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-[14px] font-bold text-sand"
                >
                  <Reply size={15} aria-hidden /> Reply
                </a>
                <button type="button" onClick={() => markRead(m, !m.read)} className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold text-ink ring-1 ring-ink/15 hover:bg-ink/5">
                  {m.read ? <Mail size={15} aria-hidden /> : <MailOpen size={15} aria-hidden />}
                  {m.read ? "Mark unread" : "Mark read"}
                </button>
                <button type="button" onClick={() => remove(m)} className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold text-[#a1301f] ring-1 ring-[#a1301f]/30 hover:bg-[#a1301f]/10">
                  <Trash2 size={15} aria-hidden /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
