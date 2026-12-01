(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  function renderResumesList(container, resumes) {
    container.replaceChildren();

    if (!resumes || resumes.length === 0) {
      var empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent =
        "No resumes saved yet. Upload a PDF/DOCX/TXT or click Save Resume in the Analyzer.";
      container.appendChild(empty);
      return;
    }

    var fragment = document.createDocumentFragment();
    resumes.forEach(function (resume) {
      var card = document.createElement("article");
      card.className = "history-card";

      var header = document.createElement("div");
      header.className = "history-card-header";

      var titleWrap = document.createElement("div");
      titleWrap.className = "history-title-wrap";

      var title = document.createElement("h4");
      title.className = "history-item-title";
      title.textContent = resume.title || resume.original_filename || "Untitled Resume";
      titleWrap.appendChild(title);

      var badges = document.createElement("div");
      badges.className = "history-badges";

      var typeBadge = document.createElement("span");
      typeBadge.className = "type-badge";
      typeBadge.textContent = String(resume.file_type || "text").toUpperCase();
      badges.appendChild(typeBadge);

      if (resume.is_default) {
        var defBadge = document.createElement("span");
        defBadge.className = "default-badge";
        defBadge.textContent = "Default";
        badges.appendChild(defBadge);
      }

      header.appendChild(titleWrap);
      header.appendChild(badges);

      var meta = document.createElement("p");
      meta.className = "history-meta";
      var skillCount = Array.isArray(resume.extracted_skills)
        ? resume.extracted_skills.length
        : 0;
      meta.textContent =
        "Saved " +
        new Date(resume.created_at).toLocaleString() +
        " • " +
        Number(resume.char_count || 0).toLocaleString() +
        " chars • " +
        skillCount +
        " skills detected";

      var actions = document.createElement("div");
      actions.className = "history-actions";

      var loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn btn-primary btn-sm";
      loadBtn.textContent = "Load in Analyzer";
      loadBtn.addEventListener("click", function () {
        if (root.CareerMatch.AnalyzerBridge) {
          root.CareerMatch.AnalyzerBridge.loadSavedResume(resume);
        }
      });
      actions.appendChild(loadBtn);

      if (!resume.is_default) {
        var defaultBtn = document.createElement("button");
        defaultBtn.type = "button";
        defaultBtn.className = "btn btn-secondary btn-sm";
        defaultBtn.textContent = "Set Default";
        defaultBtn.addEventListener("click", async function () {
          try {
            await root.CareerMatch.ResumeService.setDefaultResume(resume.id);
            root.CareerMatch.SupabaseService.showToast("Default resume updated.", "success");
            await HistoryView.render();
          } catch (err) {
            root.CareerMatch.SupabaseService.showToast(
              err && err.message ? err.message : "Failed to set default resume.",
              "error"
            );
          }
        });
        actions.appendChild(defaultBtn);
      }

      if (resume.storage_path) {
        var downloadBtn = document.createElement("button");
        downloadBtn.type = "button";
        downloadBtn.className = "btn btn-secondary btn-sm";
        downloadBtn.textContent = "Download";
        downloadBtn.addEventListener("click", async function () {
          try {
            var url = await root.CareerMatch.ResumeService.getSignedDownloadUrl(
              resume.storage_path
            );
            if (url) {
              root.open(url, "_blank", "noopener,noreferrer");
            }
          } catch (err) {
            root.CareerMatch.SupabaseService.showToast(
              err && err.message ? err.message : "Unable to generate download link.",
              "error"
            );
          }
        });
        actions.appendChild(downloadBtn);
      }

      var deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger-ghost btn-sm";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", async function () {
        deleteBtn.disabled = true;
        try {
          await root.CareerMatch.ResumeService.deleteResume(resume);
          root.CareerMatch.SupabaseService.showToast("Resume deleted.", "info");
          await HistoryView.render();
        } catch (err) {
          deleteBtn.disabled = false;
          root.CareerMatch.SupabaseService.showToast(
            err && err.message ? err.message : "Failed to delete resume.",
            "error"
          );
        }
      });
      actions.appendChild(deleteBtn);

      card.appendChild(header);
      card.appendChild(meta);
      card.appendChild(actions);
      fragment.appendChild(card);
    });

    container.appendChild(fragment);
  }

  function renderAnalysesList(container, analyses) {
    container.replaceChildren();

    if (!analyses || analyses.length === 0) {
      var empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No match checks recorded yet.";
      container.appendChild(empty);
      return;
    }

    var fragment = document.createDocumentFragment();
    analyses.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "history-card";

      var header = document.createElement("div");
      header.className = "history-card-header";

      var title = document.createElement("h4");
      title.className = "history-item-title";
      title.textContent = item.job_title || "Target Role";

      var scoreBadge = document.createElement("span");
      var pct = Number(item.match_percentage || 0);
      scoreBadge.className =
        "score-pill " +
        (pct >= 75 ? "badge-score-high" : pct >= 45 ? "badge-score-medium" : "badge-score-low");
      scoreBadge.textContent = pct + "% Match";

      header.appendChild(title);
      header.appendChild(scoreBadge);

      var meta = document.createElement("p");
      meta.className = "history-meta";
      meta.textContent =
        new Date(item.created_at).toLocaleString() +
        " • Matched " +
        item.matched_count +
        " of " +
        item.total_skills +
        " skills (" +
        item.missing_count +
        " missing)";

      var actions = document.createElement("div");
      actions.className = "history-actions";

      var inspectBtn = document.createElement("button");
      inspectBtn.type = "button";
      inspectBtn.className = "btn btn-primary btn-sm";
      inspectBtn.textContent = "View Report";
      inspectBtn.addEventListener("click", function () {
        if (root.CareerMatch.AnalyzerBridge) {
          root.CareerMatch.AnalyzerBridge.loadHistoricalAnalysis(item);
        }
      });

      var deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger-ghost btn-sm";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", async function () {
        deleteBtn.disabled = true;
        try {
          await root.CareerMatch.HistoryService.deleteAnalysis(item.id);
          root.CareerMatch.SupabaseService.showToast("Analysis entry removed.", "info");
          await HistoryView.render();
        } catch (err) {
          deleteBtn.disabled = false;
          root.CareerMatch.SupabaseService.showToast(
            err && err.message ? err.message : "Failed to delete analysis.",
            "error"
          );
        }
      });

      actions.appendChild(inspectBtn);
      actions.appendChild(deleteBtn);

      card.appendChild(header);
      card.appendChild(meta);
      card.appendChild(actions);
      fragment.appendChild(card);
    });

    container.appendChild(fragment);
  }

  var HistoryView = {
    render: async function () {
      var resumesContainer = document.getElementById("resumeHistoryList");
      var analysesContainer = document.getElementById("analysisHistoryList");

      if (resumesContainer) resumesContainer.textContent = "Loading saved resumes...";
      if (analysesContainer) analysesContainer.textContent = "Loading match history...";

      try {
        var results = await Promise.all([
          root.CareerMatch.ResumeService.listResumes(),
          root.CareerMatch.HistoryService.listAnalyses(50)
        ]);
        if (resumesContainer) renderResumesList(resumesContainer, results[0]);
        if (analysesContainer) renderAnalysesList(analysesContainer, results[1]);
      } catch (err) {
        var msg = "Unable to load history: " + (err && err.message ? err.message : "Unknown error");
        if (resumesContainer) {
          resumesContainer.replaceChildren();
          var p1 = document.createElement("p");
          p1.className = "empty-state";
          p1.textContent = msg;
          resumesContainer.appendChild(p1);
        }
        if (analysesContainer) analysesContainer.replaceChildren();
      }
    }
  };

  root.CareerMatch.HistoryView = HistoryView;
})(window);
