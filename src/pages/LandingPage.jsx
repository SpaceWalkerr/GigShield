import Outside from "../components/ui/Outside";
import CityTeaser from "./home/CityTeaser";
import Close from "./home/Close";
import DayPlans from "./home/DayPlans";
import Hero from "./home/Hero";
import RateList from "./home/RateList";
import Steps from "./home/Steps";
import WeekUnderCover from "./home/WeekUnderCover";
import "./home/home.css";

export default function LandingPage() {
  return (
    <main>
      <Hero />
      <WeekUnderCover />
      <RateList />
      <CityTeaser />
      <Steps />
      <DayPlans />
      <Outside />
      <Close />
    </main>
  );
}
