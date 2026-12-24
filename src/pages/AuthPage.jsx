import { Navigate } from "react-router-dom";
import { usePickedPlan } from "./account/usePickedPlan";

/** Old links to /auth land on the sign-in form, keeping the plan. */
export default function AuthPage() {
  return <Navigate to={`/signin?plan=${usePickedPlan().id}`} replace />;
}
