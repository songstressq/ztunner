import { notify, type NotifyOptions } from "@/components/NotificationStack";

export interface SiteNotification extends NotifyOptions {
  delay: number;
}

export const siteNotifications: SiteNotification[] = [
  {
    id: "notification_discord_4",
    title: "Join the Z-Tunner Discord!",
    message:
      "If you have any feedback about Z-Tunner, feel free to share it on the server!",
    type: "info",
    duration: 17500,
    action: {
      label: "Join Server",
      href: "https://discord.gg/DjzfEemmv",
    },
    delay: 2500,
    theme: "#8891f0",
  },
  {
    id: "notification_sunbringer_robin",
    title: "ADDED: Sunbringer & Robin",
    message:
      "Sunbringer has finally been added to Z-Tunner, alongside Robin and both of their Signature W-Engines. More info in #announcements on the Discord server.",
    type: "info",
    duration: 20000,
    delay: 3000,
  },
  {
    id: "notification_3_4_drive_disc_sets",
    title: "ADDED: 2 NEW DRIVE DISC SETS",
    message:
      "The new Version 3.4 Drive Disc sets, Monument of the Star and Bloodwing Nocturne, are now available in the Build Creator.",
    type: "info",
    duration: 20200,
    delay: 3200,
  },
  {
    id: "notification_vivian_fufu_potential",
    title: "UPDATED: Vivian, Ju Fufu & Pyrois",
    message:
      "Updated Vivian's and Ju Fufu's kits with their new Potential Visions. Added Pyrois' Mindscape Cinema N°6 for Damage Calculations.",
    type: "info",
    duration: 20400,
    delay: 3400,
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
