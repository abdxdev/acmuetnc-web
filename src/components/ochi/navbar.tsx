import { getGamathonConfig } from "@/lib/gamathon-config";
import { OchiNavbarClient } from "./navbar-client";

export async function OchiNavbar({
  isGamathonSurface = false,
}: {
  isGamathonSurface?: boolean;
} = {}) {
  const { eventInfo } = await getGamathonConfig();
  return (
    <OchiNavbarClient
      isGamathonSurface={isGamathonSurface}
      eventInfo={eventInfo}
    />
  );
}
