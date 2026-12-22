import { notify, type NotifyOptions } from "@/components/NotificationStack";

export interface SiteNotification extends NotifyOptions {
  delay: number;
}

export const siteNotifications: SiteNotification[] = [
  {
    id: "notification_discord_5",
    title: "Join the Z-Tunner Discord!",
    message:
      "If you have any feedback about Z-Tunner, feel free to share it on the server!",
    type: "info",
    duration: 17500,
    action: {
      label: "Join Server",
      href: "https://discord.gg/S9Q8M7bxT",
    },
    delay: 2500,
    theme: "#8891f0",
  },
  {
    id: "notification_abloom_hotfixes",
    title: "UPDATED: Abloom DMG Ratios",
    message:
      "Updated Abloom DMG Ratios for Vivian, Aria, Grace, Burnice and Nangong Yu based on the hotfixes related to Sunbringer’s special element, Genesis Flare.",
    type: "info",
    duration: 20000,
    delay: 3000,
  },
  // {
  //   id: "changelog_v1_2",
  //   title: "v1.2 Changelog",
  //   message: "Added End Game Mode toggles and Stun Bonuses panel.",
  //   type: "info",
  //   duration: 10000,
  //   action: { label: "Read More", href: "/changelog" },
  //   delay: 6000,
  // },
];

export function fireAllSiteNotifications() {
  const timers = siteNotifications.map((n) => {
    const { delay, ...opts } = n;
    return setTimeout(() => notify(opts), delay);
  });
  return () => timers.forEach(clearTimeout);
}
