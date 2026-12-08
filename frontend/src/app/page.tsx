import SiteScripts from "@/components/SiteScripts";
import Academics from "@/sections/home/Academics";
import Admissions from "@/sections/home/Admissions";
import CampusLife from "@/sections/home/CampusLife";
import FactsStrip from "@/sections/home/Facts";
import LearnerProfile from "@/sections/home/LearnerProfile";
import Journey from "@/sections/home/Journey";
import Cinema from "@/sections/home/Cinema";
import Values from "@/sections/home/Values";

/* Order (Launch Handbook D3): hero, four facts, vision and values, learning journey, learner
   profile, the two stages, activities, admissions. The home page is a short overview: each section points on to the page that tells it in full.
   Story, Vision & Mission, Philosophy and Values live on /about; the explorer on /campus;
   the gallery on /campus-life. */
export default function HomePage() {
  return (
    <>
      <Cinema />
      <FactsStrip />
      <Values />
      <Journey />
      <LearnerProfile />
      <Academics />
      <CampusLife />
      <Admissions />
      <SiteScripts />
    </>
  );
}
