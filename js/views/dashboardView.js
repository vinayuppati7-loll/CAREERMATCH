(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  function getScoreTierClass(score) {
    var n = Number(score) || 0;
    if (n >= 75) return "badge-score-high";
    if (n >= 45) return "badge-score-medium";
    return "badge-score-low";
  }

  function renderRecentAnalyses(container, analyses) {
    container.replaceChildren();
    if (!analyses || analyses.length === 0) {
      var empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No match analyses saved yet. Run a match check while signed in to build your history.";
      container.appendChild(empty);
      return;
    }

    var list = document.createElement("div");
    list.className = "dashboard-list";

    analyses.forEach(function (item) {
      var row = document.createElement("div");
      row.className = "dashboard-list-item";

      var info = document.createElement("div");
      info.className = "dashboard-item-info";

      var title = document.createElement("strong");
      title.className = "dashboard-item-title";
      title.textContent = item.job_title || "Target Role";

      var meta = document.createElement("span");
      meta.className = "dashboard-item-meta";
      meta.textContent =
        new Date(item.created_at).toLocaleString() +
        " • " +
        item.matched_count +
        "/" +
        item.total_skills +
        " skills matched";

      info.appendChild(title);
      info.appendChild(meta);

      var actions = document.createElement("div");
      actions.className = "dashboard-item-actions";

      var badge = document.createElement("span");
      badge.className = "score-pill " + getScoreTierClass(item.match_percentage);
      badge.textContent = item.match_percentage + "%";

      var openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-secondary btn-sm";
      openBtn.textContent = "View";
      openBtn.addEventListener("click", function () {
        if (root.CareerMatch.AnalyzerBridge) {
          root.CareerMatch.AnalyzerBridge.loadHistoricalAnalysis(item);
        }
      });

      actions.appendChild(badge);
      actions.appendChild(openBtn);
      row.appendChild(info);
      row.appendChild(actions);
      list.appendChild(row);
    });

    container.appendChild(list);
  }

  function renderTopGaps(container, gaps) {
    container.replaceChildren();
    if (!gaps || gaps.length === 0) {
      var empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "Recurring missing skills across your job checks will appear here.";
      container.appendChild(empty);
      return;
    }

    var list = document.createElement("ul");
    list.className = "gap-list";

    gaps.forEach(function (gap) {
      var li = document.createElement("li");
      li.className = "gap-list-item";

      var nameEl = document.createElement("span");
      nameEl.className = "gap-skill-name";
      nameEl.textContent = gap.name;

      var meta = document.createElement("span");
      meta.className = "gap-count-badge";
      meta.textContent = gap.count === 1 ? "1 job" : gap.count + " jobs";

      li.appendChild(nameEl);
      li.appendChild(meta);
      list.appendChild(li);
    });

    container.appendChild(list);
  }

  var DashboardView = {
    render: async function () {
      var welcomeEl = document.getElementById("dashboardWelcomeName");
      var roleEl = document.getElementById("dashboardTargetRole");
      var resumesEl = document.getElementById("dashResumeCount");
      var skillsEl = document.getElementById("dashSkillCount");
      var analysesEl = document.getElementById("dashAnalysisCount");
      var avgScoreEl = document.getElementById("dashAvgScore");
      var recentContainer = document.getElementById("dashRecentAnalyses");
      var gapsContainer = document.getElementById("dashTopGaps");

      var ProfileService = root.CareerMatch.ProfileService;
      var HistoryService = root.CareerMatch.HistoryService;
      var SupabaseService = root.CareerMatch.SupabaseService;

      try {
        var profile = ProfileService ? await ProfileService.fetchProfile() : null;
        var user = SupabaseService.getCurrentUser();
        var displayName =
          (profile && profile.full_name && profile.full_name.trim()) ||
          (user && user.email) ||
          "there";

        if (welcomeEl) welcomeEl.textContent = displayName;
        if (roleEl) {
          roleEl.textContent =
            profile && profile.target_role && profile.target_role.trim()
              ? "Target Role: " + profile.target_role.trim()
              : "Set your target role in Profile";
        }

        if (recentContainer) {
          recentContainer.textContent = "Loading dashboard summary...";
        }

        var summary = await HistoryService.getDashboardSummary();
        if (resumesEl) resumesEl.textContent = String(summary.resumeCount);
        if (skillsEl) skillsEl.textContent = String(summary.skillCount);
        if (analysesEl) analysesEl.textContent = String(summary.analysisCount);
        if (avgScoreEl) avgScoreEl.textContent = summary.averageScore + "%";

        if (recentContainer) renderRecentAnalyses(recentContainer, summary.recentAnalyses);
        if (gapsContainer) renderTopGaps(gapsContainer, summary.topGaps);
      } catch (err) {
        if (recentContainer) {
          recentContainer.replaceChildren();
          var errP = document.createElement("p");
          errP.className = "empty-state";
          errP.textContent = "Unable to load dashboard data: " + (err && err.message ? err.message : "Unknown error");
          recentContainer.appendChild(errP);
        }
      }
    }
  };

  root.CareerMatch.DashboardView = DashboardView;
})(window);
