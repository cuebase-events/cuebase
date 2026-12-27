"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ShieldWarning } from "@phosphor-icons/react";
import { useAuth } from "@/components/Providers";
import { v1Fetch } from "@/lib/api";
import { BentoCard, StatusPill } from "@/components/ui/BentoPrimitives";

type AdminTab =
  | "overview"
  | "users"
  | "groups"
  | "events"
  | "entitlements"
  | "moderation"
  | "policies"
  | "audit";

interface AdminDashboard {
  total_users: number;
  active_users: number;
  total_groups: number;
  active_groups: number;
  published_events: number;
  total_events: number;
  total_registrations: number;
  gross_volume_paise: number;
  platform_revenue_paise: number;
  subscription_revenue_paise: number;
  total_refunds_paise: number;
}

export default function AdminPortalPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [metrics, setMetrics] = useState<AdminDashboard | null>(null);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Entitlement grant form
  const [targetType, setTargetType] = useState("USER");
  const [targetId, setTargetId] = useState("");
  const [entKey, setEntKey] = useState("advanced_analytics");
  const [reason, setReason] = useState("");

  // Policy editor
  const [policyType, setPolicyType] = useState<"TERMS" | "PRIVACY" | "REFUND">("TERMS");
  const [policyVersion, setPolicyVersion] = useState("");
  const [policyDate, setPolicyDate] = useState("");
  const [policyCompany, setPolicyCompany] = useState("");
  const [policyAddress, setPolicyAddress] = useState("");
  const [policyEmail, setPolicyEmail] = useState("");
  const [policySections, setPolicySections] = useState<{ heading: string; body: string }[]>([]);
  const [policySaved, setPolicySaved] = useState<string | null>(null);

  const loadTab = useCallback(async (activeTab: AdminTab) => {
    setLoading(true);
    setErr(null);
    setPolicySaved(null);
    try {
      if (activeTab === "overview") {
        const d = await v1Fetch<AdminDashboard>("/admin/dashboard");
        setMetrics(d);
      } else if (activeTab === "users") {
        setRows(await v1Fetch("/admin/users"));
      } else if (activeTab === "groups") {
        setRows(await v1Fetch("/admin/groups"));
      } else if (activeTab === "events") {
        setRows(await v1Fetch("/admin/events"));
      } else if (activeTab === "entitlements") {
        setRows(await v1Fetch("/admin/entitlements"));
      } else if (activeTab === "moderation") {
        setRows(await v1Fetch("/admin/reports"));
      } else if (activeTab === "policies") {
        const pol = await v1Fetch<{
          version: string;
          effective_date: string;
          company_name: string;
          company_address: string;
          contact_email: string;
          sections: { heading: string; body: string }[];
        }>(`/policies/${policyType}`);
        setPolicyVersion(pol.version);
        setPolicyDate(pol.effective_date);
        setPolicyCompany(pol.company_name);
        setPolicyAddress(pol.company_address);
        setPolicyEmail(pol.contact_email);
        setPolicySections(pol.sections);
      } else if (activeTab === "audit") {
        setRows(await v1Fetch("/admin/audit-logs"));
      }
    } catch (e: unknown) {
      setErr(
        e instanceof Error
          ? e.message
          : "Administrative access required to view this section."
      );
    } finally {
      setLoading(false);
    }
  }, [policyType]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?callbackUrl=/admin");
      return;
    }
    loadTab(tab);
  }, [user, authLoading, router, tab, loadTab]);

  const handleGrantEntitlement = async (e: FormEvent) => {
    e.preventDefault();
    if (!targetId.trim() || !reason.trim()) return;
    setErr(null);
    try {
      await v1Fetch("/admin/entitlements", {
        method: "POST",
        body: JSON.stringify({
          target_type: targetType,
          target_id: targetId.trim(),
          key: entKey.trim(),
          value: true,
          reason: reason.trim(),
        }),
      });
      setTargetId("");
      setReason("");
      await loadTab("entitlements");
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Failed to grant entitlement");
    }
  };

  if (authLoading || !user) {
    return <div className="min-h-[calc(100svh-5rem)] bg-background" />;
  }

  return (
    <div className="min-h-[calc(100svh-5rem)] bg-background py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-border pb-6">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#9878FF]">
            <ShieldWarning size={15} weight="duotone" />
            <span>Platform Administration</span>
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-foreground">
            Cuebase Admin Console
          </h1>
        </div>

        {/* Navigation Strip */}
        <div className="flex items-center gap-4 overflow-x-auto border-b border-border py-4">
          {(
            [
              ["overview", "Overview"],
              ["users", "Users"],
              ["groups", "Groups"],
              ["events", "Events"],
              ["entitlements", "Entitlements"],
              ["moderation", "Moderation"],
              ["policies", "Policies"],
              ["audit", "Audit Logs"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`shrink-0 border-b-2 pb-1 font-mono text-xs uppercase tracking-wider transition-colors ${
                tab === id
                  ? "border-[#7C3AED] text-[#7C3AED] dark:text-[#9878FF]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {err && (
          <div className="mt-6 border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            {err}
          </div>
        )}

        {loading ? (
          <div className="mt-8 h-40 animate-pulse bg-muted/50" />
        ) : tab === "policies" ? (
          <div className="mt-8 space-y-6 rounded-2xl border border-border bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {(["TERMS", "PRIVACY", "REFUND"] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPolicyType(pt)}
                    className={`rounded-lg px-3.5 py-1.5 font-mono text-xs font-semibold ${
                      policyType === pt
                        ? "bg-[#7C3AED] text-white"
                        : "border border-border text-muted-foreground"
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>
              {policySaved && (
                <span className="font-mono text-xs text-[#2EC4B6]">
                  {policySaved}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                type="text"
                value={policyVersion}
                onChange={(e) => setPolicyVersion(e.target.value)}
                placeholder="Version (e.g. 2.0.1)"
                className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
              />
              <input
                type="text"
                value={policyDate}
                onChange={(e) => setPolicyDate(e.target.value)}
                placeholder="Effective Date (YYYY-MM-DD)"
                className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
              />
              <input
                type="text"
                value={policyEmail}
                onChange={(e) => setPolicyEmail(e.target.value)}
                placeholder="Contact Email"
                className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={policyCompany}
                onChange={(e) => setPolicyCompany(e.target.value)}
                placeholder="Legal Company Name"
                className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
              />
              <input
                type="text"
                value={policyAddress}
                onChange={(e) => setPolicyAddress(e.target.value)}
                placeholder="Registered Address"
                className="h-10 rounded-lg border border-border bg-background px-3 text-xs text-foreground"
              />
            </div>

            <button
              type="button"
              onClick={async () => {
                setErr(null);
                try {
                  await v1Fetch(`/admin/policies/${policyType}`, {
                    method: "PUT",
                    body: JSON.stringify({
                      version: policyVersion,
                      effective_date: policyDate,
                      company_name: policyCompany,
                      company_address: policyAddress,
                      contact_email: policyEmail,
                      sections: policySections,
                    }),
                  });
                  setPolicySaved(`Saved ${policyType} v${policyVersion}`);
                } catch (e: unknown) {
                  setErr(e instanceof Error ? e.message : "Failed to save policy");
                }
              }}
              className="crayon-btn h-10 rounded-lg bg-[#7C3AED] px-5 text-xs font-semibold text-white"
            >
              Save Policy Metadata
            </button>
          </div>
        ) : tab === "overview" && metrics ? (
          <div className="mt-8 grid grid-cols-2 gap-8 border-b border-border pb-10 sm:grid-cols-4">
            {[
              ["Users", `${metrics.active_users} / ${metrics.total_users}`],
              ["Groups", `${metrics.active_groups} / ${metrics.total_groups}`],
              ["Published Events", `${metrics.published_events} / ${metrics.total_events}`],
              ["Registrations", `${metrics.total_registrations}`],
              ["Gross Volume", `₹${(metrics.gross_volume_paise / 100).toFixed(0)}`],
              ["Platform Revenue", `₹${(metrics.platform_revenue_paise / 100).toFixed(0)}`],
              ["Subscriptions", `₹${(metrics.subscription_revenue_paise / 100).toFixed(0)}`],
              ["Refunds", `₹${(metrics.total_refunds_paise / 100).toFixed(0)}`],
            ].map(([label, val]) => (
              <div key={label}>
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                  {label}
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
                  {val}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8">
            {tab === "entitlements" && (
              <form
                onSubmit={handleGrantEntitlement}
                className="mb-8 grid grid-cols-1 gap-4 border-b border-border pb-8 sm:grid-cols-5"
              >
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value)}
                  className="border-b border-border bg-background py-2 text-xs text-foreground"
                >
                  <option value="USER">USER</option>
                  <option value="GROUP">GROUP</option>
                  <option value="EVENT">EVENT</option>
                  <option value="PLATFORM">PLATFORM</option>
                </select>
                <input
                  type="text"
                  required
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  placeholder="Target ID (or *)"
                  className="border-b border-border bg-transparent py-2 text-xs text-foreground"
                />
                <input
                  type="text"
                  required
                  value={entKey}
                  onChange={(e) => setEntKey(e.target.value)}
                  placeholder="Entitlement key"
                  className="border-b border-border bg-transparent py-2 text-xs text-foreground"
                />
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason"
                  className="border-b border-border bg-transparent py-2 text-xs text-foreground"
                />
                <button
                  type="submit"
                  className="h-9 rounded-xl bg-[#7C3AED] px-4 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                >
                  Grant Override
                </button>
              </form>
            )}

            <div className="divide-y divide-border border-y border-border">
              {rows.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No records found.
                </p>
              ) : (
                rows.map((row, idx) => (
                  <div
                    key={String(row.id || idx)}
                    className="flex flex-col justify-between gap-2 py-3.5 text-xs sm:flex-row sm:items-center"
                  >
                    <div className="font-mono text-foreground">
                      {String(
                        row.email ||
                          row.name ||
                          row.title ||
                          row.action ||
                          row.key ||
                          row.reason ||
                          row.id
                      )}
                    </div>
                    <div className="font-mono text-muted-foreground">
                      {String(
                        row.account_status ||
                          row.status ||
                          row.target_type ||
                          ""
                      )}{" "}
                      · {String(row.id || "")}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
