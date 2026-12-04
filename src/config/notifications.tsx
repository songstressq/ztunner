import { notify, type NotifyOptions } from "@/components/NotificationStack";

export interface SiteNotification extends NotifyOptions {
  delay: number;
}

export const siteNotifications: SiteNotification[] = [
  {
    id: "notification_discord_3",
    title: "Join the Z-Tunner Discord!",
    message:
      "If you have any feedback about Z-Tunner, feel free to share it on the server!",
    type: "info",
    duration: 15000,
    action: {
      label: "Join Server",
      href: "https://discord.gg/DjzfEemmv",
    },
    delay: 2500,
    theme: "#8891f0",
  },
  {
    id: "notification_abloom_dmg",
    title: "ADDED: Abloom DMG",
    message:
      "The Damage Calculator now supports Abloom DMG. More details about this, Sunbringer and Robin on #announcements on the Discord server.",
    type: "info",
    duration: 20000,
    delay: 3000,
  },
  {
    id: "notification_vivian_fufu_potential",
    title: "UPDATED: Vivian & Ju Fufu",
    message:
      "Both Vivian's and Ju Fufu's kits have been updated with their respective Potential Visions.",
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
