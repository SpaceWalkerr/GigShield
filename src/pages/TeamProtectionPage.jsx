import { useEffect, useRef, useState } from "react";
import { Copy, Share2 } from "lucide-react";
import PageCover from "../components/shell/PageCover";
import { Field } from "../components/ui/Field";
import planDetails from "../data/planDetails.json";
import { useT } from "../hooks/useT";
import { formatCurrency } from "../utils/format";
import { readLinkedApps } from "../utils/linkedApps";
import { calculateWeeklyPremium } from "../utils/pricing";
import { getLocalTeamState, hydrateTeamState, saveTeamState } from "../utils/teamProtection";
import TeamRoof, { maxRiders } from "./team/TeamRoof";
import "./team/team.css";

const perRider = 2;
const most = 18;

function newCode() {
  return `GS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export default function TeamProtectionPage({ session }) {
  const t = useT();
  const [team, setTeam] = useState(getLocalTeamState);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [justAdded, setJustAdded] = useState("");
  const [note, setNote] = useState("");
  const field = useRef(null);

  const workerId = session?.workerId;
  const members = Array.isArray(team.members) ? team.members : [];
  const off = Math.min(most, members.length * perRider);
  const plan = planDetails.find((entry) => entry.id === session?.selectedPlanId) ?? planDetails[0];
  const price = calculateWeeklyPremium({ basePremium: plan.weeklyPremium, platformCount: readLinkedApps(session).length, riskLevel: session?.riskLevel || "Low" }).adjustedPremium;
  const saving = Math.round((price * off) / 100);
  const full = members.length >= maxRiders;

  useEffect(() => {
    let alive = true;
    hydrateTeamState({ workerId }).then((saved) => {
      if (alive && saved) setTeam(saved);
    });
    return () => {
      alive = false;
    };
  }, [workerId]);

  const keep = (next) => {
    setTeam(next);
    void saveTeamState(next, { workerId });
  };

  const addRider = (event) => {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setNameError(t("Write the rider's name first.", "पहले राइडर का नाम लिखें।", "Pehle rider ka naam likho."));
      field.current?.focus();
      return;
    }
    if (members.some((member) => member.name.toLowerCase() === clean.toLowerCase())) {
      setNameError(t(`${clean} is already in your team.`, `${clean} पहले से आपकी टीम में है।`, `${clean} pehle se aapki team mein hai.`));
      field.current?.focus();
      return;
    }
    const id = `${Date.now()}`;
    keep({ ...team, inviteCode: team.inviteCode || newCode(), members: [...members, { id, name: clean, verified: true }] });
    setJustAdded(id);
    setName("");
    setNameError("");
    field.current?.focus();
  };

  const removeRider = (id) => keep({ ...team, members: members.filter((member) => member.id !== id) });

  const inviteText = t(
    `Join ${team.teamName || "my team"} on GigShield. Team code: ${team.inviteCode}`,
    `GigShield पर ${team.teamName || "मेरी टीम"} से जुड़ें। टीम कोड: ${team.inviteCode}`,
    `GigShield par ${team.teamName || "meri team"} se judo. Team code: ${team.inviteCode}`,
  );
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(team.inviteCode);
      setNote(t("Code copied.", "कोड कॉपी हो गया।", "Code copy ho gaya."));
    } catch {
      setNote(t("Copying is blocked here. Press and hold the code to copy it.", "यहां कॉपी नहीं हो सकता। कोड को दबाकर रखें और कॉपी करें।", "Yahan copy nahin ho sakta. Code ko dabakar rakho aur copy karo."));
    }
  };
  const share = async () => {
    try {
      await navigator.share({ text: inviteText });
    } catch {
      /* the rider closed the share sheet */
    }
  };

  return (
    <main className="team-page">
      <PageCover>
        <div className="team-top">
          <div>
            <h1 className="t-1">{t("Tie your tarps together", "अपने तिरपाल जोड़ें", "Apne tirpal jodo")}</h1>
            <p className="lede">
              {t(
                `Each rider in your team takes ${perRider}% off your week, up to ${most}%.`,
                `टीम का हर राइडर आपके हफ्ते से ${perRider}% घटाता है, ${most}% तक।`,
                `Team ka har rider aapke hafte se ${perRider}% ghatata hai, ${most}% tak.`,
              )}
            </p>
          </div>
          <p className="team-off" aria-live="polite">
            <span className="display num">{off}%</span>
            {off
              ? t(`off, about ${formatCurrency(saving)} a week on your ${plan.name} plan`, `की छूट, आपके ${plan.name} प्लान पर करीब ${formatCurrency(saving)} प्रति हफ्ता`, `off, aapke ${plan.name} plan par kareeb ${formatCurrency(saving)} per hafta`)
              : t("off so far. Add your first rider.", "की छूट अभी। पहला राइडर जोड़ें।", "off abhi tak. Pehla rider jodo.")}
          </p>
        </div>
      </PageCover>

      <div className="wrap page-body team-body">
        <TeamRoof you={session?.name || "You"} members={members.slice(0, maxRiders)} justAdded={justAdded} onRemove={removeRider} />

        <div className="team-side">
          <form className="team-add" onSubmit={addRider} noValidate>
            <Field
              id="rider-name"
              label={t("Add a rider", "राइडर जोड़ें", "Rider jodo")}
              error={nameError}
              hint={
                full
                  ? t("Your roof is full. More riders won't lower the price.", "आपकी छत पूरी हो गई। और राइडर से कीमत कम नहीं होगी।", "Aapki chhat poori ho gayi. Aur riders se price kam nahin hoga.")
                  : t(`${maxRiders - members.length} places left for the full ${most}%.`, `पूरे ${most}% के लिए ${maxRiders - members.length} जगह बाकी।`, `Poore ${most}% ke liye ${maxRiders - members.length} jagah baaki.`)
              }
            >
              <div className="team-field">
                <input
                  ref={field}
                  id="rider-name"
                  className="input"
                  autoComplete="off"
                  maxLength={40}
                  value={name}
                  disabled={full}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby="rider-name-note"
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError("");
                  }}
                />
                <button type="submit" className="btn btn-rope" disabled={full}>
                  {t("Tie in", "जोड़ें", "Jodo")}
                </button>
              </div>
            </Field>
          </form>

          <Field id="team-name" label={t("Team name", "टीम का नाम", "Team ka naam")}>
            <input
              id="team-name"
              className="input"
              maxLength={40}
              value={team.teamName || ""}
              placeholder="City Shield Squad"
              onChange={(event) => setTeam((current) => ({ ...current, teamName: event.target.value }))}
              onBlur={() => keep(team)}
            />
          </Field>

          <section className="slab team-code">
            <h2 className="t-3">{t("Team code", "टीम कोड", "Team code")}</h2>
            {team.inviteCode ? (
              <>
                <p className="t-2 display num">{team.inviteCode}</p>
                <div>
                  <button type="button" className="btn btn-tarp" onClick={copyCode}>
                    <Copy size={18} aria-hidden="true" />
                    {t("Copy", "कॉपी करें", "Copy karo")}
                  </button>
                  {"share" in navigator ? (
                    <button type="button" className="btn btn-line" onClick={share}>
                      <Share2 size={18} aria-hidden="true" />
                      {t("Share", "शेयर करें", "Share karo")}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="link"
                    onClick={() => {
                      keep({ ...team, inviteCode: newCode() });
                      setNote(t("New code made. The old one stops working.", "नया कोड बन गया। पुराना अब काम नहीं करेगा।", "Naya code ban gaya. Purana ab kaam nahin karega."));
                    }}
                  >
                    {t("New code", "नया कोड", "Naya code")}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="soft">{t("Send a code so friends can find your team.", "कोड भेजें ताकि दोस्त आपकी टीम ढूंढ सकें।", "Code bhejo taaki dost aapki team dhoondh sakein.")}</p>
                <div>
                  <button type="button" className="btn btn-tarp" onClick={() => keep({ ...team, teamName: team.teamName || "City Shield Squad", inviteCode: newCode() })}>
                    {t("Make a code", "कोड बनाएं", "Code banao")}
                  </button>
                </div>
              </>
            )}
            <p className="small muted" role="status">
              {note}
            </p>
          </section>
          <p className="small muted">
            {t(
              "In this demo you add riders by hand, and the saving is worked out here only.",
              "इस डेमो में राइडर हाथ से जोड़े जाते हैं, और बचत सिर्फ यहां दिखती है।",
              "Is demo mein riders haath se jodte ho, aur saving sirf yahan dikhti hai.",
            )}
          </p>
        </div>
      </div>
    </main>
  );
}
