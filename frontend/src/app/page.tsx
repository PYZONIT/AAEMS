import CampusExplorer from "@/components/CampusExplorer";
import Gallery from "@/components/Gallery";
import SiteScripts from "@/components/SiteScripts";
import { gallery } from "@/data/gallery";
import { getFacilities } from "@/lib/cms";
import Academics from "@/sections/home/Academics";
import Admissions from "@/sections/home/Admissions";
import CampusLife from "@/sections/home/CampusLife";
import Facts from "@/sections/home/Facts";
import Chapters from "@/sections/home/Chapters";
import Cinema from "@/sections/home/Cinema";
import Philosophy from "@/sections/home/Philosophy";
import Story from "@/sections/home/Story";
import Values from "@/sections/home/Values";
import VisionMission from "@/sections/home/VisionMission";

export default async function HomePage() {
  const facilities = await getFacilities();
  return (
    <>
      <Cinema />
      <CampusExplorer facilities={facilities} />
      <Facts />
      <Chapters />
      <Philosophy />
      <VisionMission />
      <Story />
      <Academics />
      <CampusLife />
      <Values />
      <Gallery items={gallery} title={<>Life at <em>AAEMS.</em></>} />
      <Admissions />
      <SiteScripts />
    </>
  );
}
