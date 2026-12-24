import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import ARIAChat from "./components/ARIAChat";
import Navbar from "./components/Navbar";
import NotificationStack from "./components/NotificationStack";
import PageCover from "./components/shell/PageCover";
import SiteFooter from "./components/shell/SiteFooter";
import TabBar from "./components/shell/TabBar";
import { CoverContext } from "./components/shell/coverContext";
import { isAppPath, pageName } from "./components/shell/nav";
import { useHydratedSession } from "./hooks/useHydratedSession";
import { useT } from "./hooks/useT";
import { accountsOn } from "./utils/accounts";
import { getRouterBasename } from "./utils/authRedirect";
import { formatCurrency } from "./utils/format";
import { pushNotification } from "./utils/notifications";
import { fetchWorkerClaimAlerts } from "./services/backend/claimStatusService";
import {
  fetchLatestOpenPayoutCandidateFromBackend,
  fetchRecentPayoutAlertsFromBackend,
} from "./services/backend/payoutService";

const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const LandingPage = lazy(() => import("./pages/LandingPage"));
const PricingPage = lazy(() => import("./pages/PricingPage"));
const IncomeRadarPage = lazy(() => import("./pages/IncomeRadarPage"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const TriggerPage = lazy(() => import("./pages/TriggerPage"));
const FraudGuardPage = lazy(() => import("./pages/FraudGuardPage"));
const PayoutPage = lazy(() => import("./pages/PayoutPage"));
const PayoutReceivedPage = lazy(() => import("./pages/PayoutReceivedPage"));
const PayoutHistoryPage = lazy(() => import("./pages/PayoutHistoryPage"));
const PredictiveHistoryPage = lazy(() => import("./pages/PredictiveHistoryPage"));
const CommunityHeatmapPage = lazy(() => import("./pages/CommunityHeatmapPage"));
const TeamProtectionPage = lazy(() => import("./pages/TeamProtectionPage"));
const TrustCenterPage = lazy(() => import("./pages/TrustCenterPage"));
const AdminOperationsPage = lazy(() => import("./pages/AdminOperationsPage"));
const GetProtected = lazy(() => import("./pages/GetProtected"));
const JudgeDemoPage = lazy(() => import("./pages/JudgeDemoPage"));

function PageError() {
  const t = useT();
  return (
    <main>
      <PageCover>
        <div role="alert">
          <h1 className="t-1">{t("This page didn't load", "यह पेज नहीं खुला", "Yeh page nahin khula")}</h1>
          <p className="lede">
            {t(
              "Check your connection, then reload. If it keeps happening, start again from the home page.",
              "अपना कनेक्शन जांचें और दोबारा लोड करें। फिर भी न खुले तो होम पेज से शुरू करें।",
              "Apna connection check karo aur reload karo. Phir bhi na khule toh home page se shuru karo.",
            )}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-rope" onClick={() => window.location.reload()}>
              {t("Reload page", "पेज दोबारा लोड करें", "Page reload karo")}
            </button>
            <button type="button" className="btn btn-line" onClick={() => window.location.assign(import.meta.env.BASE_URL)}>
              {t("Go to home page", "होम पेज पर जाएं", "Home page par jao")}
            </button>
          </div>
        </div>
      </PageCover>
    </main>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    return this.state.hasError ? <PageError /> : this.props.children;
  }
}

function PageLoading() {
  const t = useT();
  return (
    <main className="page-loading">
      <span className="waiting" role="status">
        <span className="sr-only">{t("Loading", "लोड हो रहा है", "Load ho raha hai")}</span>
      </span>
    </main>
  );
}

function App() {
  // Preview builds run inside a frame that owns the address bar
  if (import.meta.env.VITE_ROUTER === "memory") {
    return (
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>
    );
  }
  return (
    <BrowserRouter basename={getRouterBasename()}>
      <AppShell />
    </BrowserRouter>
  );
}

function AppShell() {
  const t = useT();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const { session, sessionReady, setSession } = useHydratedSession();
  const [coverHeight, setCoverHeight] = useState(0);
  const inApp = isAppPath(pathname);
  const name = pageName(pathname);
  const title = name
    ? `${t(...name)} | GigShield`
    : t("GigShield: weekly income cover for delivery riders", "GigShield: डिलीवरी राइडर्स के लिए हफ्ते का कमाई कवर", "GigShield: delivery riders ke liye hafte ka income cover");

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <CoverContext.Provider value={setCoverHeight}>
      <a className="skip-link" href="#content">
        {t("Skip to content", "सीधे सामग्री पर जाएं", "Seedha content par jao")}
      </a>
      {/* screen readers hear which page opened */}
      <p className="sr-only" aria-live="polite">
        {navigationType === "PUSH" ? title : ""}
      </p>
      <WorkerNotificationBridge session={session} sessionReady={sessionReady} />
      <NotificationStack />
      <Navbar />

      <div className={inApp ? "stage has-tabbar" : "stage"} id="content">
        <div className="cover" style={{ height: coverHeight }} data-off={coverHeight === 0 || undefined} aria-hidden="true">
          <div className="cover-cloth" />
          <div className="cover-hem" />
        </div>

        <ErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoading />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/product" element={<ProductPage />} />
              <Route path="/income-radar" element={<IncomeRadarPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/triggers" element={<TriggerPage />} />
              <Route path="/fraud-guard" element={<FraudGuardPage />} />
              <Route path="/get-protected" element={<GetProtected setSession={setSession} />} />
              <Route path="/judge-demo" element={<JudgeDemoPage setSession={setSession} />} />

              <Route path="/dashboard" element={<DashboardPage session={session} setSession={setSession} />} />
              <Route path="/profile" element={<ProfilePage session={session} setSession={setSession} />} />
              <Route path="/payout" element={<PayoutPage />} />
              <Route path="/payout-received" element={<PayoutReceivedPage />} />
              <Route path="/payout-history" element={<PayoutHistoryPage />} />
              <Route path="/predictive-history" element={<PredictiveHistoryPage />} />
              <Route path="/community-heatmap" element={<CommunityHeatmapPage />} />
              <Route path="/team-protection" element={<TeamProtectionPage session={session} />} />
              <Route path="/trust-center" element={<TrustCenterPage />} />
              <Route path="/admin-ops" element={<AdminOperationsPage />} />

              {/* Sign-in is switched off for now: every account route opens the cover page */}
              <Route path="/signin" element={<Navigate to="/dashboard" replace />} />
              <Route path="/signup" element={<Navigate to="/dashboard" replace />} />
              <Route path="/auth" element={<Navigate to="/dashboard" replace />} />
              <Route path="/auth/callback" element={<Navigate to="/dashboard" replace />} />
              <Route path="/support" element={<Navigate to="/dashboard" replace />} />
              <Route path="/admin" element={<Navigate to="/admin-ops" replace />} />
              {/* Older links used a slash here */}
              <Route path="/payout/received" element={<Navigate to="/payout-received" replace />} />
              <Route path="/payout/history" element={<Navigate to="/payout-history" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>

        <SiteFooter />
        <ARIAChat session={session} button={pathname !== "/get-protected"} />
      </div>

      {inApp ? <TabBar /> : null}
      {navigationType === "PUSH" && !inApp ? <div key={pathname} className="wipe" aria-hidden="true" /> : null}
    </CoverContext.Provider>
  );
}

function WorkerNotificationBridge({ session, sessionReady }) {
  const seenIdsRef = useRef(new Set());

  useEffect(() => {
    if (!accountsOn || !sessionReady || !session?.isAuthenticated) {
      return undefined;
    }

    let alive = true;

    const announce = (key, notification) => {
      if (seenIdsRef.current.has(key)) return;
      seenIdsRef.current.add(key);
      pushNotification(notification);
    };

    const syncNotifications = async () => {
      const [claims, payouts, openPayout] = await Promise.all([
        fetchWorkerClaimAlerts({ limit: 3 }),
        fetchRecentPayoutAlertsFromBackend({ limit: 3 }),
        fetchLatestOpenPayoutCandidateFromBackend(),
      ]);

      if (!alive) {
        return;
      }

      claims.forEach((claim) => {
        announce(`claim-${claim.id}-${claim.status}`, {
          type: claim.status === "paid" || claim.status === "approved" ? "success" : "info",
          category: "claims",
          title:
            claim.status === "approved" ? "Claim approved" : claim.status === "paid" ? "Claim settled" : "Protection started",
          message: claim.recommendation || `GigShield created ${claim.claimNumber} for ${claim.city || "your area"}.`,
        });
      });

      payouts.forEach((payout) => {
        announce(`payout-${payout.payoutId}-${payout.lifecycleStatus}`, {
          type: payout.lifecycleStatus === "settled" ? "success" : payout.lifecycleStatus === "failed" ? "error" : "info",
          category: "payouts",
          title:
            payout.lifecycleStatus === "settled"
              ? "Payout settled"
              : payout.lifecycleStatus === "failed"
                ? "Payout needs attention"
                : "Payout queued",
          message: `${formatCurrency(Number(payout.payoutAmount || 0))}, reference ${payout.payoutId}`,
        });
      });

      if (openPayout?.payoutId) {
        announce(`open-payout-${openPayout.payoutId}`, {
          type: "info",
          category: "payouts",
          title: "Verification pending",
          message: `Open Payouts to verify and receive ${formatCurrency(Number(openPayout.payoutAmount || 0))}.`,
        });
      }
    };

    syncNotifications();
    const intervalId = window.setInterval(syncNotifications, 30000);

    return () => {
      alive = false;
      window.clearInterval(intervalId);
    };
  }, [session?.isAuthenticated, session?.workerId, sessionReady]);

  return null;
}

export default App;
