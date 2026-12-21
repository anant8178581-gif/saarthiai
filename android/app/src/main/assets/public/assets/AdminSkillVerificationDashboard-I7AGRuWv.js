import { c as createLucideIcon, r as reactExports, a8 as DEFAULT_PRICING_CONFIG, a9 as fetchPricingConfig, h as apiFetch, j as jsxRuntimeExports, O as ShieldCheck, aa as ArrowLeft, w as Store, s as CircleAlert, z as Search, G as Eye, P as Plus, X, C as CircleCheck, W as Clock, ab as CircleX, ac as Award, ad as soundService, ae as clearCachedPricing } from "./index-mJhmtrAp.js";
/**
 * @license lucide-react v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  [
    "path",
    {
      d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      key: "1c8476"
    }
  ],
  ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
  ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }]
];
const Save = createLucideIcon("save", __iconNode$1);
/**
 * @license lucide-react v0.563.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
      key: "1i5ecw"
    }
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
];
const Settings = createLucideIcon("settings", __iconNode);
const AdminSkillVerificationDashboard = ({
  onBackToApp
}) => {
  var _a, _b, _c, _d, _e;
  const [submissions, setSubmissions] = reactExports.useState([]);
  const [stats, setStats] = reactExports.useState({ total: 0, pending: 0, verified: 0, rejected: 0, additionalRequired: 0 });
  const [activeTab, setActiveTab] = reactExports.useState("submissions");
  const [statusFilter, setStatusFilter] = reactExports.useState("all");
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [selectedSubmission, setSelectedSubmission] = reactExports.useState(null);
  const [adminError, setAdminError] = reactExports.useState(null);
  const [reviewAction, setReviewAction] = reactExports.useState(null);
  const [reviewNotes, setReviewNotes] = reactExports.useState("");
  const [isSubmittingReview, setIsSubmittingReview] = reactExports.useState(false);
  const [artisans, setArtisans] = reactExports.useState([]);
  const [pricingForm, setPricingForm] = reactExports.useState(DEFAULT_PRICING_CONFIG);
  const [pricingSavedMsg, setPricingSavedMsg] = reactExports.useState(null);
  const [isSavingPricing, setIsSavingPricing] = reactExports.useState(false);
  const [categories, setCategories] = reactExports.useState([]);
  const [newCategoryName, setNewCategoryName] = reactExports.useState("");
  const [newCategoryHindi, setNewCategoryHindi] = reactExports.useState("");
  reactExports.useEffect(() => {
    fetchSubmissions();
    fetchCategories();
    fetchArtisans();
    fetchPricingConfig(true).then(setPricingForm).catch(() => {
    });
  }, []);
  const fetchSubmissions = async () => {
    setAdminError(null);
    try {
      const res = await apiFetch("/api/skills/submissions?all=true");
      if (res.status === 401 || res.status === 403) {
        setAdminError("Verified Admin authentication required to view or approve verification queues.");
        return;
      }
      if (res.ok) {
        const d = await res.json();
        setSubmissions(d.submissions || []);
        setStats(d.stats || {});
      }
    } catch (e) {
      console.warn("Failed to load submissions", e);
    }
  };
  const fetchArtisans = async () => {
    try {
      const res = await apiFetch("/api/bazaar/artisans");
      if (res.ok) {
        const d = await res.json();
        setArtisans(d.artisans || []);
      }
    } catch {
    }
  };
  const handleVerifyArtisan = async (uid, approved) => {
    var _a2, _b2;
    setAdminError(null);
    try {
      const res = await apiFetch(`/api/admin/artisans/${encodeURIComponent(uid)}/verify`, {
        method: "POST",
        body: JSON.stringify({ approved })
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setAdminError((j == null ? void 0 : j.error) || "Could not update artisan verification status.");
        return;
      }
      (_b2 = (_a2 = soundService).playSuccess) == null ? void 0 : _b2.call(_a2);
      await fetchArtisans();
    } catch {
      setAdminError("Network error while verifying artisan.");
    }
  };
  const handleSavePricing = async (e) => {
    var _a2, _b2;
    e.preventDefault();
    setAdminError(null);
    setPricingSavedMsg(null);
    setIsSavingPricing(true);
    try {
      const payload = {
        customerConvenienceFee: pricingForm.customerConvenienceFeeInr,
        workerOnboardingFee: pricingForm.workerOnboardingFeeInr,
        workerMonthlyPass: pricingForm.workerMonthlyPassInr,
        workerDailyPass: pricingForm.workerDailyPassInr,
        priorityBoost3Days: pricingForm.workerPriorityBoostInr,
        workerCommissionPercent: pricingForm.workerCommissionPercent,
        bazaarCommissionPercent: pricingForm.artisanBazaarFeePercent,
        bazaarCommissionEnabled: pricingForm.artisanBazaarFeePercent > 0
      };
      const res = await apiFetch("/api/admin/pricing", {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAdminError((json == null ? void 0 : json.error) || "Only a verified admin can update platform pricing.");
        return;
      }
      clearCachedPricing();
      const refreshed = await fetchPricingConfig(true);
      setPricingForm(refreshed);
      setPricingSavedMsg("Platform pricing updated and applied to checkout endpoints.");
      (_b2 = (_a2 = soundService).playSuccess) == null ? void 0 : _b2.call(_a2);
    } catch {
      setAdminError("Could not save pricing settings.");
    } finally {
      setIsSavingPricing(false);
    }
  };
  const fetchCategories = async () => {
    try {
      const res = await apiFetch("/api/skills/categories");
      if (res.ok) {
        const d = await res.json();
        setCategories(d.categories || []);
      }
    } catch (e) {
      console.warn("Failed to load categories", e);
    }
  };
  const handleExecuteReview = async () => {
    var _a2, _b2;
    if (!selectedSubmission || !reviewAction) return;
    if (reviewAction === "reject" && !reviewNotes.trim()) {
      setAdminError("Please provide a reason note for rejecting verification.");
      return;
    }
    setIsSubmittingReview(true);
    setAdminError(null);
    try {
      const res = await apiFetch("/api/skills/review", {
        method: "POST",
        body: JSON.stringify({
          submissionId: selectedSubmission.id,
          decision: reviewAction,
          notes: reviewNotes.trim() || (reviewAction === "approve" ? "Approved based on visual evidence standards compliance and assessment completion." : "Additional evidence requested.")
        })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setAdminError((err == null ? void 0 : err.error) || "Unauthorized or failed review update.");
        return;
      }
      (_b2 = (_a2 = soundService).playSuccess) == null ? void 0 : _b2.call(_a2);
      await fetchSubmissions();
      setReviewAction(null);
      setSelectedSubmission(null);
      setReviewNotes("");
    } catch {
      setAdminError("Error updating review decision.");
    } finally {
      setIsSubmittingReview(false);
    }
  };
  const handleToggleCategory = async (catId) => {
    var _a2, _b2;
    const updated = categories.map((c) => c.id === catId ? { ...c, enabled: !c.enabled } : c);
    setCategories(updated);
    try {
      const res = await apiFetch("/api/skills/categories", {
        method: "POST",
        body: JSON.stringify({ categories: updated })
      });
      if (res.ok) (_b2 = (_a2 = soundService).playSuccess) == null ? void 0 : _b2.call(_a2);
    } catch (e) {
      console.warn("Failed to update category", e);
    }
  };
  const handleAddCategory = async (e) => {
    var _a2, _b2;
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const newCat = {
      id: `cat-${newCategoryName.toLowerCase().replace(/\s+/g, "-")}`,
      name: newCategoryName.trim(),
      labelHindi: newCategoryHindi.trim() || newCategoryName.trim(),
      description: "Configured by Admin",
      iconName: "Wrench",
      enabled: true,
      suggestedSpecialisations: [`${newCategoryName} General Services`]
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    setNewCategoryName("");
    setNewCategoryHindi("");
    try {
      const res = await apiFetch("/api/skills/categories", {
        method: "POST",
        body: JSON.stringify({ categories: updated })
      });
      if (res.ok) (_b2 = (_a2 = soundService).playSuccess) == null ? void 0 : _b2.call(_a2);
    } catch (e2) {
      console.warn("Failed to add category", e2);
    }
  };
  const filteredSubmissions = submissions.filter((s) => {
    var _a2, _b2, _c2;
    const matchesSearch = ((_a2 = s.workerName) == null ? void 0 : _a2.toLowerCase().includes(searchQuery.toLowerCase())) || ((_b2 = s.claimedCategory) == null ? void 0 : _b2.toLowerCase().includes(searchQuery.toLowerCase())) || ((_c2 = s.id) == null ? void 0 : _c2.toLowerCase().includes(searchQuery.toLowerCase()));
    if (statusFilter === "all") return matchesSearch;
    if (statusFilter === "pending") return matchesSearch && (s.status === "Human Review Pending" || s.status === "AI Analysed");
    if (statusFilter === "verified") return matchesSearch && s.status === "Verified";
    if (statusFilter === "rejected") return matchesSearch && s.status === "Rejected";
    if (statusFilter === "additional") return matchesSearch && s.status === "Additional Evidence Required";
    return matchesSearch;
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-4xl mx-auto min-h-screen bg-slate-50 text-slate-900 flex flex-col pb-24 animate-in fade-in duration-200", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-[#0B2447] text-white p-5 sm:p-6 shadow-xl rounded-b-3xl", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-300 border border-teal-400/30 flex items-center justify-center shadow-inner", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { size: 24 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base sm:text-lg font-black tracking-tight", children: "Admin Verification & Audit Console" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-teal-200 font-medium", children: "Authorized human review of multimodal AI skill suggestions & evidence" })
          ] })
        ] }),
        onBackToApp && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: onBackToApp,
            className: "px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { size: 13 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Back to App" })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 pt-4 overflow-x-auto", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setActiveTab("submissions"),
            className: `px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${activeTab === "submissions" ? "bg-teal-500 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"}`,
            children: [
              "Skill Queue (",
              stats.pending || 0,
              ")"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setActiveTab("artisans"),
            className: `px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${activeTab === "artisans" ? "bg-teal-500 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Store, { size: 13 }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "Artisans (",
                artisans.length,
                ")"
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setActiveTab("pricing"),
            className: `px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${activeTab === "pricing" ? "bg-teal-500 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Settings, { size: 13 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Platform Pricing" })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setActiveTab("categories"),
            className: `px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${activeTab === "categories" ? "bg-teal-500 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"}`,
            children: [
              "Categories (",
              categories.length,
              ")"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setActiveTab("audit_log"),
            className: `px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${activeTab === "audit_log" ? "bg-teal-500 text-slate-950" : "bg-white/10 text-white hover:bg-white/20"}`,
            children: "Audit Trail"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-6 flex-1 space-y-5", children: [
      adminError && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs font-bold text-red-800 flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { size: 16, className: "text-red-600 flex-shrink-0" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: adminError })
      ] }),
      activeTab === "submissions" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-slate-400 block", children: "Total Claims" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-black text-slate-900 font-mono", children: stats.total || submissions.length })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-amber-50 p-3.5 rounded-2xl border border-amber-200 shadow-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-amber-800 block", children: "Pending Review" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-black text-amber-950 font-mono", children: stats.pending || 0 })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200 shadow-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-emerald-800 block", children: "Verified Pros" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-black text-emerald-950 font-mono", children: stats.verified || 0 })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-rose-50 p-3.5 rounded-2xl border border-rose-200 shadow-xs", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-rose-800 block", children: "Rejected / Incomplete" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xl font-black text-rose-950 font-mono", children: stats.rejected || 0 })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative w-full sm:w-72", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { size: 15, className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: searchQuery,
                onChange: (e) => setSearchQuery(e.target.value),
                placeholder: "Search by worker name or category...",
                className: "w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none focus:border-teal-600"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0", children: ["all", "pending", "verified", "rejected", "additional"].map((filterKey) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setStatusFilter(filterKey),
              className: `px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap cursor-pointer ${statusFilter === filterKey ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`,
              children: filterKey.replace("_", " ")
            },
            filterKey
          )) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: filteredSubmissions.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-white p-8 rounded-3xl border border-slate-200 text-center text-slate-400 text-xs", children: "No submissions match the current filter." }) : filteredSubmissions.map((sub) => {
          var _a2, _b2, _c2, _d2;
          const isPending = sub.status === "Human Review Pending" || sub.status === "AI Analysed";
          const isVerified = sub.status === "Verified";
          const isRejected = sub.status === "Rejected";
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "div",
            {
              className: "bg-white p-4 rounded-3xl border border-slate-200 hover:border-slate-300 shadow-xs transition-all space-y-3",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-2xl bg-teal-50 text-teal-800 border border-teal-200 flex items-center justify-center font-black text-sm", children: ((_a2 = sub.workerName) == null ? void 0 : _a2.charAt(0)) || "W" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-slate-900", children: sub.workerName }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${isVerified ? "bg-emerald-100 text-emerald-800" : isPending ? "bg-amber-100 text-amber-800 animate-pulse" : isRejected ? "bg-rose-100 text-rose-800" : "bg-blue-100 text-blue-800"}`, children: sub.status })
                      ] }),
                      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-slate-500 font-medium", children: [
                        "Claimed: ",
                        /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: sub.claimedCategory }),
                        " • Ref: #",
                        sub.id
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center gap-2 self-end sm:self-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "button",
                    {
                      type: "button",
                      onClick: () => setSelectedSubmission(sub),
                      className: "px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer shadow-xs",
                      children: [
                        /* @__PURE__ */ jsxRuntimeExports.jsx(Eye, { size: 13 }),
                        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Inspect Evidence" })
                      ]
                    }
                  ) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-200", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-slate-400 block", children: "AI Detected:" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-slate-800", children: [
                      ((_b2 = sub.aiAnalysis) == null ? void 0 : _b2.suggestedPrimaryCategory) || sub.claimedCategory,
                      " (Confidence: ",
                      ((_c2 = sub.aiAnalysis) == null ? void 0 : _c2.evidenceConfidence) || "Moderate",
                      ")"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-slate-400 block", children: "Evidence Uploads:" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-slate-800", children: [
                      ((_d2 = sub.evidenceItems) == null ? void 0 : _d2.length) || 1,
                      " sample(s) attached"
                    ] })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-slate-400 block", children: "Assessment:" }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-emerald-700", children: sub.assessmentResult ? `Passed (${sub.assessmentResult.scorePercentage}%)` : "Skipped / Pending" })
                  ] })
                ] })
              ]
            },
            sub.id
          );
        }) })
      ] }),
      activeTab === "categories" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5 animate-in fade-in duration-200", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-slate-900 uppercase tracking-tight", children: "Configurable Worker Categories" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 font-medium", children: "Admins can enable, disable, or add new artisan categories dynamically." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleAddCategory, className: "p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black uppercase text-slate-700 block", children: "Add New Trade Category:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: newCategoryName,
                onChange: (e) => setNewCategoryName(e.target.value),
                placeholder: "Category Name in English (e.g. Glass Installer)",
                className: "px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-teal-600"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: newCategoryHindi,
                onChange: (e) => setNewCategoryHindi(e.target.value),
                placeholder: "Category Name in Hindi (e.g. ग्लास / कांच कारीगर)",
                className: "px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-teal-600"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "submit",
              className: "px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { size: 14 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Add Category to Live System" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5", children: categories.map((cat) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("h5", { className: "text-xs font-black text-slate-900", children: cat.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] text-slate-500", children: cat.labelHindi })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => handleToggleCategory(cat.id),
                  className: `px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${cat.enabled ? "bg-emerald-100 text-emerald-800 border border-emerald-300" : "bg-slate-200 text-slate-500"}`,
                  children: cat.enabled ? "Active" : "Disabled"
                }
              )
            ]
          },
          cat.id
        )) })
      ] }),
      activeTab === "artisans" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-slate-900", children: "Kalaa Bazaar Artisan Approvals" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500", children: "Approve or revoke verified seller status for local craft producers." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: artisans.map((art) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-slate-900", children: art.workshopName }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-xs font-bold ${art.verifiedByAdmin ? "text-emerald-700" : "text-amber-700"}`, children: art.verifiedByAdmin ? "Verified Artisan" : "Pending Review" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-slate-600", children: [
              art.artisanName || art.displayName,
              " · ",
              art.city,
              ", ",
              art.state,
              " · ",
              art.experienceYears ?? art.yearsExperience ?? 1,
              " yrs exp"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleVerifyArtisan(art.uid, true),
                disabled: art.verifiedByAdmin,
                className: "px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer",
                children: "Approve"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => handleVerifyArtisan(art.uid, false),
                disabled: !art.verifiedByAdmin,
                className: "px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer",
                children: "Revoke"
              }
            )
          ] })
        ] }, art.uid)) })
      ] }),
      activeTab === "pricing" && /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSavePricing, className: "bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 space-y-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-slate-900", children: "Server-Authoritative Pricing Configuration" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500", children: "Changes apply immediately to checkout validation, worker passes, and Bazaar commission calculations." })
        ] }),
        pricingSavedMsg && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800", children: pricingSavedMsg }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1 block", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-700", children: "Customer Convenience Fee (INR)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: 0,
                max: 500,
                value: pricingForm.customerConvenienceFeeInr,
                onChange: (e) => setPricingForm({ ...pricingForm, customerConvenienceFeeInr: Number(e.target.value) }),
                className: "w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1 block", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-700", children: "Worker Onboarding Fee (INR)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: 0,
                max: 1e3,
                value: pricingForm.workerOnboardingFeeInr,
                onChange: (e) => setPricingForm({ ...pricingForm, workerOnboardingFeeInr: Number(e.target.value) }),
                className: "w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1 block", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-700", children: "Worker Monthly Pass (INR / 30 days)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: 0,
                max: 1e3,
                value: pricingForm.workerMonthlyPassInr,
                onChange: (e) => setPricingForm({ ...pricingForm, workerMonthlyPassInr: Number(e.target.value) }),
                className: "w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1 block", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-700", children: "Worker Daily Pass (INR / day)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: 0,
                max: 200,
                value: pricingForm.workerDailyPassInr,
                onChange: (e) => setPricingForm({ ...pricingForm, workerDailyPassInr: Number(e.target.value) }),
                className: "w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1 block", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-700", children: "Priority Visibility Boost (INR)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: 0,
                max: 500,
                value: pricingForm.workerPriorityBoostInr,
                onChange: (e) => setPricingForm({ ...pricingForm, workerPriorityBoostInr: Number(e.target.value) }),
                className: "w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "space-y-1 block", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold text-slate-700", children: "Kalaa Bazaar Fee (%)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "number",
                min: 0,
                max: 15,
                step: 0.5,
                value: pricingForm.artisanBazaarFeePercent,
                onChange: (e) => setPricingForm({ ...pricingForm, artisanBazaarFeePercent: Number(e.target.value) }),
                className: "w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "submit",
            disabled: isSavingPricing,
            className: "px-5 py-2.5 bg-[#0B2447] hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Save, { size: 14 }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isSavingPricing ? "Saving..." : "Save Platform Pricing" })
            ]
          }
        )
      ] }),
      activeTab === "audit_log" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4 animate-in fade-in duration-200", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-black text-slate-900 uppercase tracking-tight", children: "Verification Decisions Audit Trail" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500 font-medium", children: "Server-recorded audit trail of reviewer decisions and reason notes." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2.5", children: submissions.flatMap((s) => (s.auditTrail || []).map((a, i) => ({ ...a, subId: s.id, workerName: s.workerName, key: `${s.id}-${i}` }))).map((log) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black text-slate-900", children: log.action }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] text-slate-500 font-mono", children: [
                "#",
                log.subId
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-600", children: log.details }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] text-teal-700 font-bold", children: [
              "By: ",
              log.performedBy
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] text-slate-400 font-mono whitespace-nowrap", children: new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) })
        ] }, log.key)) })
      ] })
    ] }),
    selectedSubmission && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white rounded-t-3xl", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-teal-400 tracking-wider", children: "Submission Verification Dossier" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-base font-black text-white mt-0.5", children: [
            selectedSubmission.workerName,
            " • Ref #",
            selectedSubmission.id
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => {
              setSelectedSubmission(null);
              setReviewAction(null);
            },
            className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-all",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 16 })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-5 space-y-4 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-slate-50 border border-slate-200 rounded-2xl", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-slate-500 block", children: "Worker Claim" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-slate-900 mt-0.5", children: selectedSubmission.claimedCategory }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-600 mt-1", children: selectedSubmission.claimedSpecialisation })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-teal-50 border border-teal-200 rounded-2xl", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-teal-700 block", children: "AI Suggestion" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h4", { className: "text-sm font-black text-teal-950 mt-0.5", children: ((_a = selectedSubmission.aiAnalysis) == null ? void 0 : _a.suggestedPrimaryCategory) || selectedSubmission.claimedCategory }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[10px] font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded-full inline-block mt-1", children: [
              "Confidence: ",
              ((_b = selectedSubmission.aiAnalysis) == null ? void 0 : _b.evidenceConfidence) || "Moderate"
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[11px] font-black uppercase text-slate-700 tracking-wider block", children: [
            "Attached Practical Work Evidence (",
            ((_c = selectedSubmission.evidenceItems) == null ? void 0 : _c.length) || 0,
            "):"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-2", children: (selectedSubmission.evidenceItems || []).map((ev, idx) => {
            var _a2, _b2;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 aspect-video relative group", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "img",
                {
                  src: ev.secureStoragePath,
                  alt: "Submitted evidence",
                  className: "w-full h-full object-cover"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/90 to-transparent text-white text-[10px]", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-bold capitalize", children: ev.captureSource === "live_camera" ? "Live Camera Geotag" : ev.evidenceType }),
                ev.geotag && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "truncate text-[9px] font-mono text-amber-300", children: [
                  (_a2 = ev.geotag.lat) == null ? void 0 : _a2.toFixed(5),
                  ", ",
                  (_b2 = ev.geotag.lng) == null ? void 0 : _b2.toFixed(5),
                  " • ",
                  ev.geotag.siteName
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-[9px] text-slate-300", children: ev.description })
              ] })
            ] }, idx);
          }) })
        ] }),
        ((_d = selectedSubmission.aiAnalysis) == null ? void 0 : _d.authenticityReport) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: `p-4 rounded-2xl border space-y-2 text-xs ${selectedSubmission.aiAnalysis.authenticityReport.isSafeAndVerified ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black uppercase text-[10px] text-slate-800", children: "AI Anti-Fake & Geotag Audit" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "span",
                  {
                    className: `text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${selectedSubmission.aiAnalysis.authenticityReport.isSafeAndVerified ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`,
                    children: (_e = selectedSubmission.aiAnalysis.authenticityReport.authenticityStatus) == null ? void 0 : _e.replace(/_/g, " ")
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-slate-700 font-medium", children: selectedSubmission.aiAnalysis.authenticityReport.verdictSummary }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[11px] text-slate-600", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Geotag Forensics:" }),
                " ",
                selectedSubmission.aiAnalysis.authenticityReport.geotagForensicExplanation
              ] })
            ]
          }
        ),
        selectedSubmission.aiAnalysis && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2 text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-black uppercase text-[10px] text-slate-600 block", children: "AI Multimodal Observation:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-slate-700 font-medium leading-relaxed", children: selectedSubmission.aiAnalysis.visibleEvidence }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-[11px] text-slate-500 pt-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Uncertainty Notes:" }),
            " ",
            selectedSubmission.aiAnalysis.uncertaintyNotes
          ] })
        ] }),
        selectedSubmission.assessmentResult && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-[10px] font-black uppercase text-emerald-800 block", children: "Category Knowledge Assessment" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-bold text-emerald-950", children: [
              "Score: ",
              selectedSubmission.assessmentResult.correctAnswers,
              " / ",
              selectedSubmission.assessmentResult.totalQuestions,
              " (",
              selectedSubmission.assessmentResult.scorePercentage,
              "%)"
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 20, className: "text-emerald-600" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 bg-slate-100 rounded-2xl space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-black uppercase text-slate-700 block", children: "Reviewer Decision & Mandatory Audit Reason:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-3 gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setReviewAction("approve"),
                className: `py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${reviewAction === "approve" ? "bg-emerald-600 text-white shadow-md" : "bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 14 }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Approve" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setReviewAction("request_more"),
                className: `py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${reviewAction === "request_more" ? "bg-amber-600 text-white shadow-md" : "bg-white border border-slate-300 text-slate-700 hover:bg-amber-50"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 14 }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Request Docs" })
                ]
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: () => setReviewAction("reject"),
                className: `py-2 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1 transition-all cursor-pointer ${reviewAction === "reject" ? "bg-rose-600 text-white shadow-md" : "bg-white border border-slate-300 text-slate-700 hover:bg-rose-50"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleX, { size: 14 }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Reject" })
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "textarea",
            {
              value: reviewNotes,
              onChange: (e) => setReviewNotes(e.target.value),
              rows: 2,
              placeholder: "Record mandatory verification reasons (e.g. Verified panel wiring alignment, valid ITI certificate, or unclear photo needing retake)...",
              className: "w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs outline-none focus:border-slate-800"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "button",
            {
              type: "button",
              disabled: !reviewAction || isSubmittingReview,
              onClick: handleExecuteReview,
              className: `w-full py-3 rounded-xl text-xs font-black uppercase tracking-wider text-white shadow-md flex items-center justify-center gap-2 cursor-pointer ${reviewAction ? "bg-slate-900 hover:bg-black" : "bg-slate-300 cursor-not-allowed shadow-none"}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Award, { size: 15 }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Save Official Review Decision" })
              ]
            }
          )
        ] })
      ] })
    ] }) })
  ] });
};
export {
  AdminSkillVerificationDashboard,
  AdminSkillVerificationDashboard as default
};
