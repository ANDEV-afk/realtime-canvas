"use client";

import { Analytics, type BeforeSend } from "@vercel/analytics/next";

const sanitizeUrl: BeforeSend = (event) => {
  const url = new URL(event.url, window.location.origin);

  // Invite links grant access and can also appear in the login redirect.
  if (url.pathname.startsWith("/invite/")) {
    url.pathname = "/invite/[inviteCode]";
  }
  url.searchParams.delete("redirect");
  url.hash = "";

  return { ...event, url: url.href };
};

export function WebAnalytics() {
  return <Analytics beforeSend={sanitizeUrl} />;
}
