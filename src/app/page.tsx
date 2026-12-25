import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { LandingPage } from "@/components/landing/landing-page";

export default async function Home() {
  const session = await auth.api
    .getSession({ headers: await headers() })
    .catch(() => null);

  return <LandingPage isSignedIn={Boolean(session)} />;
}
