import { r as reactExports, j as jsxRuntimeExports, a0 as Recycle, R as RefreshCw, P as Plus, T as TriangleAlert, S as Sparkles, b as Camera, z as Search, H as Hammer, K as MapPin, I as IndianRupee, a1 as Wrench, W as Clock, C as CircleCheck, h as apiFetch, a2 as suggestRepairCategoryAI, f as compressImageFile } from "./index-rVclJaJJ.js";
const CATEGORIES = [
  "Appliances",
  "Furniture",
  "Electronics",
  "Tailoring & Textiles",
  "Plumbing & Fixtures",
  "Other Craft"
];
function getCategoryLabel(cat) {
  return cat === "Appliances" ? "Home Appliances" : cat;
}
const RepairReuseHub = ({
  currentUserUid,
  currentRole = "customer",
  userCity = "Delhi",
  isAuthenticated = false,
  onRequireLogin
}) => {
  const [repairs, setRepairs] = reactExports.useState([]);
  const [loading, setLoading] = reactExports.useState(true);
  const [error, setError] = reactExports.useState(null);
  const [filterMode, setFilterMode] = reactExports.useState("all");
  const [selectedCategory, setSelectedCategory] = reactExports.useState("all");
  const [searchQuery, setSearchQuery] = reactExports.useState("");
  const [showForm, setShowForm] = reactExports.useState(false);
  const [itemTitle, setItemTitle] = reactExports.useState("");
  const [category, setCategory] = reactExports.useState("Furniture");
  const [issueDescription, setIssueDescription] = reactExports.useState("");
  const [city, setCity] = reactExports.useState(userCity);
  const [estimatedBudget, setEstimatedBudget] = reactExports.useState("450");
  const [preferUpcycle, setPreferUpcycle] = reactExports.useState(false);
  const [beforePhotoUrl, setBeforePhotoUrl] = reactExports.useState(void 0);
  const [submitting, setSubmitting] = reactExports.useState(false);
  const [aiBusy, setAiBusy] = reactExports.useState(false);
  const [aiSuggestion, setAiSuggestion] = reactExports.useState(null);
  const [busyId, setBusyId] = reactExports.useState(null);
  const loadRepairs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/repairs");
      const data = await res.json();
      if (res.ok && Array.isArray(data.repairs)) {
        setRepairs(data.repairs);
      } else {
        setError(data.error || "Could not load repair requests.");
      }
    } catch {
      setError("Unable to reach Repair & Reuse server.");
    } finally {
      setLoading(false);
    }
  };
  reactExports.useEffect(() => {
    loadRepairs();
  }, []);
  const handlePhotoUpload = async (e) => {
    var _a;
    const file = (_a = e.target.files) == null ? void 0 : _a[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, { maxDim: 900, quality: 0.72 });
      setBeforePhotoUrl(compressed.dataUrl);
    } catch {
      setError("Could not process photo. Try a smaller JPG or PNG image.");
    }
  };
  const handleAiSuggest = async () => {
    const desc = `${itemTitle} ${issueDescription}`.trim();
    if (!desc) return;
    setAiBusy(true);
    try {
      const res = await suggestRepairCategoryAI({ itemDescription: desc });
      if (res == null ? void 0 : res.suggestion) {
        setAiSuggestion(res.suggestion);
        const sTrade = String(res.suggestion.suggestedTrade || "").toLowerCase();
        if (sTrade.includes("electr")) setCategory("Electronics");
        else if (sTrade.includes("carpenter") || sTrade.includes("wood")) setCategory("Furniture");
        else if (sTrade.includes("appliance")) setCategory("Appliances");
        else if (sTrade.includes("tailor")) setCategory("Tailoring & Textiles");
        else if (sTrade.includes("plumb")) setCategory("Plumbing & Fixtures");
        if (String(res.suggestion.recommendedPath || "").toLowerCase() === "upcycle") {
          setPreferUpcycle(true);
        }
      }
    } catch {
    } finally {
      setAiBusy(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireLogin == null ? void 0 : onRequireLogin();
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch("/api/repairs", {
        method: "POST",
        body: JSON.stringify({
          itemTitle,
          category,
          issueDescription,
          city,
          estimatedBudget: Number(estimatedBudget) || 350,
          preferUpcycle,
          beforePhotoUrl
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not post repair request.");
      }
      setRepairs((prev) => [data.repair, ...prev]);
      setItemTitle("");
      setIssueDescription("");
      setBeforePhotoUrl(void 0);
      setAiSuggestion(null);
      setShowForm(false);
    } catch (err) {
      setError((err == null ? void 0 : err.message) || "Sign in first to post a repair request.");
    } finally {
      setSubmitting(false);
    }
  };
  const handleUpdateStatus = async (id, nextStatus, afterFile) => {
    if (!isAuthenticated) {
      onRequireLogin == null ? void 0 : onRequireLogin();
      return;
    }
    setBusyId(id);
    setError(null);
    try {
      let afterPhotoUrl;
      if (afterFile) {
        const compressed = await compressImageFile(afterFile, { maxDim: 900, quality: 0.72 });
        afterPhotoUrl = compressed.dataUrl;
      }
      const res = await apiFetch(`/api/repairs/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus, afterPhotoUrl })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Status update failed.");
      }
      setRepairs((prev) => prev.map((r) => r.id === id ? data.repair : r));
    } catch (err) {
      setError((err == null ? void 0 : err.message) || "Could not update repair status.");
    } finally {
      setBusyId(null);
    }
  };
  const isWorkerUser = currentRole === "worker" || currentRole === "artisan";
  const filtered = repairs.filter((r) => {
    if (filterMode === "open" && r.status !== "open") return false;
    if (filterMode === "upcycle" && !r.preferUpcycle) return false;
    if (filterMode === "mine" && currentUserUid && r.requesterUid !== currentUserUid && r.assignedWorkerUid !== currentUserUid) {
      return false;
    }
    if (selectedCategory !== "all" && r.category !== selectedCategory) return false;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return r.itemTitle.toLowerCase().includes(q) || r.issueDescription.toLowerCase().includes(q) || r.city.toLowerCase().includes(q) || r.requesterName.toLowerCase().includes(q);
    }
    return true;
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full max-w-6xl mx-auto px-2 sm:px-4 py-4 sm:py-6 space-y-5 overflow-x-hidden", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start gap-3.5 min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Recycle, { className: "w-6 h-6" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl sm:text-2xl font-bold text-slate-900 tracking-tight break-words", children: "Repair & Reuse Hub (मरम्मत और पुन: उपयोग)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs sm:text-sm text-slate-600 mt-1", children: isWorkerUser ? "Accept neighborhood appliance/craft repairs for 0% commission — or post your own worn tools, machines, or items for fellow karigars to fix." : "Fix broken appliances, wooden furniture, brassware, or textiles with nearby skilled workers instead of discarding them." })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2.5 shrink-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: loadRepairs,
            className: "p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0",
            title: "Refresh requests",
            "aria-label": "Refresh repair requests",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "w-4 h-4" })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "button",
          {
            type: "button",
            onClick: () => setShowForm((v) => !v),
            className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs sm:text-sm font-semibold hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4 shrink-0" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: isWorkerUser ? "Post Tool" : "Post Broken / Upcycle Item" })
            ]
          }
        )
      ] })
    ] }),
    error && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 shrink-0" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: error })
    ] }),
    showForm && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "form",
      {
        onSubmit: handleSubmit,
        className: "bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-bold text-slate-900", children: isWorkerUser ? "Post Broken Workshop Tool or Equipment" : "Describe Item for Repair or Upcycling" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                onClick: handleAiSuggest,
                disabled: aiBusy || !itemTitle && !issueDescription,
                className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 disabled:opacity-50 whitespace-nowrap",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "w-3.5 h-3.5" }),
                  aiBusy ? "Analyzing..." : "AI Triage & Safety Tip"
                ]
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-semibold text-slate-700 mb-1", children: "Item / Tool Name *" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  required: true,
                  value: itemTitle,
                  onChange: (e) => setItemTitle(e.target.value),
                  placeholder: isWorkerUser ? "e.g., Hammer Drill Chuck Jam / Overlock Sewing Machine" : "e.g., Loose Teak Chair Leg / Mixer Grinder Motor",
                  className: "w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-semibold text-slate-700 mb-1", children: "Repair Category" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "select",
                {
                  value: category,
                  onChange: (e) => setCategory(e.target.value),
                  className: "w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600",
                  children: CATEGORIES.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: c, children: getCategoryLabel(c) }, c))
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-semibold text-slate-700 mb-1", children: "City / Locality *" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "text",
                  required: true,
                  value: city,
                  onChange: (e) => setCity(e.target.value),
                  className: "w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-semibold text-slate-700 mb-1", children: "Estimated Budget (₹ INR)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "number",
                  min: 50,
                  max: 25e3,
                  value: estimatedBudget,
                  onChange: (e) => setEstimatedBudget(e.target.value),
                  className: "w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "block text-xs font-semibold text-slate-700 mb-1", children: "Damage Details & Desired Outcome *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "textarea",
              {
                required: true,
                rows: 3,
                value: issueDescription,
                onChange: (e) => setIssueDescription(e.target.value),
                placeholder: "Explain what is broken, missing parts, or how you want it repurposed...",
                className: "w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
              }
            )
          ] }),
          aiSuggestion && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "font-semibold text-indigo-950", children: [
              "AI Repair Guidance: ",
              aiSuggestion.recommendedPath,
              " · Trade: ",
              aiSuggestion.suggestedTrade,
              " · Est.",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono", children: aiSuggestion.estimatedInrRange })
            ] }),
            aiSuggestion.safetyNote && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5", children: [
              "Safety first: ",
              aiSuggestion.safetyNote
            ] }),
            aiSuggestion.actionSteps && aiSuggestion.actionSteps.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "list-disc pl-4 text-slate-700", children: aiSuggestion.actionSteps.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: s }, i)) })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-4", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "checkbox",
                    checked: preferUpcycle,
                    onChange: (e) => setPreferUpcycle(e.target.checked),
                    className: "rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Open to creative craft upcycling" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Camera, { className: "w-3.5 h-3.5" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: beforePhotoUrl ? "Photo Attached" : "Add Before Photo" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "file", accept: "image/*", onChange: handlePhotoUpload, className: "hidden" })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "button",
                  onClick: () => setShowForm(false),
                  className: "px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50",
                  children: "Cancel"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "button",
                {
                  type: "submit",
                  disabled: submitting,
                  className: "px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50",
                  children: submitting ? "Publishing..." : "Publish Request"
                }
              )
            ] })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3 min-w-0", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col md:flex-row md:items-center md:justify-between gap-3 min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap items-center gap-2 min-w-0", children: [
          { id: "all", label: "All Requests" },
          { id: "open", label: "Open for Workers" },
          { id: "upcycle", label: "Upcycling Friendly" },
          ...currentUserUid ? [{ id: "mine", label: "My Items & Accepted" }] : []
        ].map((tab) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setFilterMode(tab.id),
            className: `px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${filterMode === tab.id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`,
            children: tab.label
          },
          tab.id
        )) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-3 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative flex-1 sm:w-56", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                type: "text",
                value: searchQuery,
                onChange: (e) => setSearchQuery(e.target.value),
                placeholder: "Search item, tool, city...",
                className: "w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap", children: [
            filtered.length,
            " request",
            filtered.length === 1 ? "" : "s",
            " · 0% worker cut"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 overflow-x-auto pb-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setSelectedCategory("all"),
            className: `px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${selectedCategory === "all" ? "bg-emerald-700 text-white" : "bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100"}`,
            children: "All Categories"
          }
        ),
        CATEGORIES.map((cat) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setSelectedCategory(cat),
            className: `px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${selectedCategory === cat ? "bg-emerald-700 text-white" : "bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100"}`,
            children: getCategoryLabel(cat)
          },
          cat
        ))
      ] })
    ] }),
    loading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-44 rounded-2xl bg-slate-100 animate-pulse" }, i)) }) : filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Hammer, { className: "w-8 h-8 text-slate-300 mx-auto" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-slate-700", children: "No repair requests match this filter yet." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-slate-500", children: "Post a worn furniture piece, power tool, appliance, or garment for local repair." })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-5", children: filtered.map((req) => {
      const isOwner = Boolean(currentUserUid && req.requesterUid === currentUserUid);
      const isAssigned = Boolean(currentUserUid && req.assignedWorkerUid === currentUserUid);
      const canAcceptRepair = !isOwner && req.status === "open";
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4 min-w-0",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-slate-500 font-medium truncate", children: [
                    getCategoryLabel(req.category),
                    " · ",
                    /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "w-3 h-3 inline -mt-0.5" }),
                    " ",
                    req.city,
                    req.preferUpcycle ? " · Upcycle Welcome" : ""
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-base font-bold text-slate-900 mt-0.5 break-words", children: req.itemTitle })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right shrink-0", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "font-mono font-bold text-slate-900 tabular-nums text-sm", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(IndianRupee, { className: "w-3.5 h-3.5 inline -mt-0.5" }),
                    req.estimatedBudget
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500", children: req.status.replace("_", " ") })
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-slate-600", children: req.issueDescription }),
              (req.beforePhotoUrl || req.afterPhotoUrl) && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2.5", children: [
                req.beforePhotoUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl overflow-hidden border border-slate-200 bg-slate-50", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "img",
                    {
                      src: req.beforePhotoUrl,
                      alt: `Before repair: ${req.itemTitle}`,
                      className: "w-full h-28 object-cover",
                      referrerPolicy: "no-referrer"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] font-semibold text-slate-500 px-2 py-1", children: "Before Photo" })
                ] }),
                req.afterPhotoUrl && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-xl overflow-hidden border border-emerald-200 bg-emerald-50", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "img",
                    {
                      src: req.afterPhotoUrl,
                      alt: `After repair: ${req.itemTitle}`,
                      className: "w-full h-28 object-cover",
                      referrerPolicy: "no-referrer"
                    }
                  ),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[10px] font-semibold text-emerald-700 px-2 py-1", children: "After Repair Photo" })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-slate-500 truncate max-w-full", children: [
                "Posted by ",
                /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { className: "text-slate-800", children: req.requesterName }),
                req.assignedWorkerName ? ` · Assigned: ${req.assignedWorkerName}` : ""
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
                canAcceptRepair && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    disabled: busyId === req.id,
                    onClick: () => handleUpdateStatus(req.id, "accepted"),
                    className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Wrench, { className: "w-3.5 h-3.5" }),
                      " Accept Repair"
                    ]
                  }
                ),
                req.status === "accepted" && (isAssigned || isOwner) && /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  "button",
                  {
                    type: "button",
                    disabled: busyId === req.id,
                    onClick: () => handleUpdateStatus(req.id, "in_repair"),
                    className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "w-3.5 h-3.5" }),
                      " Start Repair"
                    ]
                  }
                ),
                (req.status === "accepted" || req.status === "in_repair") && (isAssigned || isOwner) && /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 cursor-pointer whitespace-nowrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Mark Done (+Photo)" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "input",
                    {
                      type: "file",
                      accept: "image/*",
                      className: "hidden",
                      onChange: (e) => {
                        var _a;
                        const f = (_a = e.target.files) == null ? void 0 : _a[0];
                        handleUpdateStatus(req.id, "completed", f);
                      }
                    }
                  )
                ] }),
                req.status === "completed" && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 text-emerald-700 font-semibold whitespace-nowrap", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "w-3.5 h-3.5" }),
                  " Restored & Reused"
                ] })
              ] })
            ] })
          ]
        },
        req.id
      );
    }) })
  ] });
};
export {
  RepairReuseHub as default
};
