"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { DropdownMenu } from "radix-ui";
import { ArrowUpRight, Briefcase, ChevronDown, FolderKanban, Mail } from "lucide-react";
import { SafeLink, useConsole } from "@/components/admin/Console";
import PasswordDialog from "@/components/admin/PasswordDialog";
import { send } from "@/components/admin/send";
import { useUnread } from "@/components/admin/unread";

const LINKS = [
  { name: "Messages", href: "/admin/contact", Icon: Mail },
  { name: "Projects", href: "/admin/projects", Icon: FolderKanban },
  { name: "Experience", href: "/admin/experience", Icon: Briefcase },
];

const ITEM = "flex min-h-[44px] cursor-pointer items-center gap-2 px-5 text-[15px] outline-none data-[highlighted]:bg-[#1f1c25]";

export default function Navbar({ recent }) {
  const pathname = usePathname();
  const { admin, mayLeave, say } = useConsole();
  const [password, setPassword] = useState(false);
  const unread = useUnread(recent).size;
  // The editors put their save bar where the phone tabs sit.
  const editing = /^\/admin\/(projects|experience)\/./.test(pathname);

  const signOut = async () => {
    if (!(await mayLeave())) return;
    try {
      await send("auth/logout");
      window.location.assign("/admin");
    } catch (error) {
      say(error.message, { bad: true });
    }
  };

  return (
    <>
      <header className="gutter fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-6 border-b border-line bg-ink">
        <SafeLink href="/admin/contact" className="flex min-w-0 items-baseline gap-2.5 text-[16px] font-bold tracking-[-0.03em]">
          <span className="truncate">Mohd Mizna Ansari</span>
          <span className="text-[14px] font-semibold tracking-normal text-violet-pale">Admin</span>
        </SafeLink>

        <div className="flex items-center gap-9">
          <nav aria-label="Admin" className="hidden items-center gap-9 wide:flex">
            {LINKS.map(({ name, href }) => {
              const current = pathname.startsWith(href);
              return (
                <SafeLink
                  key={href}
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={clsx(
                    "text-[15px] transition-colors",
                    current ? "font-semibold text-violet-pale" : "text-soft hover:text-fg"
                  )}
                >
                  {name}
                  {name === "Messages" && unread > 0 && <Count n={unread} className="ml-2" />}
                </SafeLink>
              );
            })}
          </nav>

          <DropdownMenu.Root modal={false}>
            {/* A fixed id: the generated one differs between server and browser here. */}
            <DropdownMenu.Trigger id="account-menu" className="btn-text">
              {admin.canEdit ? "Account" : "Demo"}
              <ChevronDown size={16} aria-hidden="true" />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                aria-labelledby="account-menu"
                align="end"
                sideOffset={6}
                className="panel z-40 min-w-[250px] overflow-hidden pb-2"
              >
                <p className="break-all border-b border-line px-5 py-4 text-[14px] text-muted">{admin.email}</p>
                <DropdownMenu.Item asChild className={clsx(ITEM, "mt-2")}>
                  <a href="/" target="_blank" rel="noreferrer">
                    Open the site <ArrowUpRight size={16} aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </DropdownMenu.Item>
                {admin.canEdit && (
                  <DropdownMenu.Item className={ITEM} onSelect={() => setPassword(true)}>
                    Change password
                  </DropdownMenu.Item>
                )}
                <DropdownMenu.Item className={ITEM} onSelect={signOut}>
                  Sign out
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </header>

      {!editing && (
        <nav
          aria-label="Admin"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-line bg-ink pb-[env(safe-area-inset-bottom)] wide:hidden"
        >
          {LINKS.map(({ name, href, Icon }) => {
            const current = pathname.startsWith(href);
            return (
              <SafeLink
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={clsx(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[13px]",
                  current ? "font-semibold text-violet-pale" : "text-soft"
                )}
              >
                <span className="relative">
                  <Icon size={20} aria-hidden="true" />
                  {name === "Messages" && unread > 0 && <Count n={unread} className="absolute -right-4 -top-1.5" />}
                </span>
                {name}
              </SafeLink>
            );
          })}
        </nav>
      )}

      {password && <PasswordDialog onClose={() => setPassword(false)} />}
    </>
  );
}

function Count({ n, className }) {
  return (
    <span
      className={clsx(
        "inline-grid h-[18px] min-w-[18px] place-items-center rounded-full bg-violet-deep px-1 text-[11px] font-bold text-white",
        className
      )}
    >
      {n}
      <span className="sr-only"> new</span>
    </span>
  );
}
