import { useSearchParams } from "react-router-dom";
import planDetails from "../../data/planDetails.json";
import userProfile from "../../data/userProfile.json";

export const planStorageKey = "gigshieldSelectedPlanId";

/** The plan in the link, else the last one picked on this device, else the default. */
export function usePickedPlan() {
  const [params] = useSearchParams();
  const wanted = [params.get("plan"), localStorage.getItem(planStorageKey), userProfile.selectedPlanId];
  return wanted.map((id) => planDetails.find((plan) => plan.id === id)).find(Boolean) ?? planDetails[0];
}
