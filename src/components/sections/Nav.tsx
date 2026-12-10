import { getStarCount } from "@/lib/github";
import { NavFrame } from "./NavFrame";

/** Sticky, minimal navigation. The star count comes from the GitHub API, cached hourly. */
export async function Nav() {
  const stars = await getStarCount();
  return <NavFrame stars={stars} />;
}
