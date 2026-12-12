import type { Profile, WeeklySummary } from "../domain";

const ownerName = process.env.PRODUCT_STUDIO_OWNER_NAME?.trim() ?? "";
export const profile: Profile = {
  name: ownerName,
  fullName: ownerName,
  unreadNotifications: 0,
};

/** Studio footer banner figures. */
export const weeklySummary: WeeklySummary = {
  updates: 0,
  products: 0,
};
