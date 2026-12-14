import SiteScripts from "@/components/SiteScripts";
import { getPage, getSite } from "@/lib/content";
import Academics from "@/sections/home/Academics";
import Admissions from "@/sections/home/Admissions";
import CampusLife from "@/sections/home/CampusLife";
import FactsStrip from "@/sections/home/Facts";
import LearnerProfile from "@/sections/home/LearnerProfile";
import Journey from "@/sections/home/Journey";
import Cinema from "@/sections/home/Cinema";
import "@/styles/routes/cinema.css";
import "@/styles/routes/admissions.css";

/* Order: hero, four facts, learning journey, learner
   profile, the two stages, activities, admissions. (The values band, sections/home/Values.tsx,
   is held back for now.) The home page is a short overview: each section points on to the page that tells it in full.
   Story, Vision & Mission, Philosophy and Values live on /about; the explorer on /campus;
   the gallery on /campus-life.
   Every word and photograph here is edited under Website pages → Home page (backend/cms/pages/home.py). */
export default async function HomePage() {
  const [c, site] = await Promise.all([getPage("home"), getSite()]);
  return (
    <>
      <Cinema c={c.opening} candidacy={site.candidacy} />
      <FactsStrip />
      {c.journey.visible ? <Journey c={c.journey} /> : null}
      {c.profile.visible ? <LearnerProfile c={c.profile} /> : null}
      {c.academics.visible ? <Academics c={c.academics} grades={site.grades} /> : null}
      {c.campus.visible ? <CampusLife c={c.campus} /> : null}
      <Admissions c={c.admissions} />
      <SiteScripts />
    </>
  );
}
