(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const resumeInput = document.getElementById("resumeInput");
    const jobDescriptionInput = document.getElementById("jobDescriptionInput");
    const resumeCharCount = document.getElementById("resumeCharCount");
    const jobCharCount = document.getElementById("jobCharCount");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const resetBtn = document.getElementById("resetBtn");
    const heroCtaBtn = document.getElementById("heroCtaBtn");
    const errorMessage = document.getElementById("errorMessage");

    const resultsSection = document.getElementById("resultsSection");
    const matchPercentageEl = document.getElementById("matchPercentage");
    const matchProgressEl = document.getElementById("matchProgress");
    const progressTrackEl = matchProgressEl ? matchProgressEl.parentElement : null;
    const scoreSummaryText = document.getElementById("scoreSummaryText");
    const matchedSkillsEl = document.getElementById("matchedSkills");
    const missingSkillsEl = document.getElementById("missingSkills");
    const suggestionsEl = document.getElementById("suggestions");
    const matchedCountEl = document.getElementById("matchedCount");
    const missingCountEl = document.getElementById("missingCount");
    const totalSkillsCountEl = document.getElementById("totalSkillsCount");
    const analysisTimestampEl = document.getElementById("analysisTimestamp");

    // Full-stack extension elements (optional when running standalone)
    const resumeDropZone = document.getElementById("resumeDropZone");
    const resumeFileInput = document.getElementById("resumeFileInput");
    const uploadStatus = document.getElementById("uploadStatus");
    const resumeTitleInput = document.getElementById("resumeTitleInput");
    const storeFileCheckbox = document.getElementById("storeFileCheckbox");
    const saveResumeBtn = document.getElementById("saveResumeBtn");
    const jobTitleInput = document.getElementById("jobTitleInput");

    const DEFAULT_SUMMARY_TEXT =
      "Submit your resume and a job description to see your compatibility score.";

    let activeResumeId = null;
    let pendingUploadMeta = null;

    function getCareerMatch() {
      return window.CareerMatch || {};
    }

    function formatCharCount(length) {
      return length === 1 ? "1 character" : length.toLocaleString() + " characters";
    }

    function updateCharCounts() {
      if (resumeCharCount && resumeInput) {
        resumeCharCount.textContent = formatCharCount(resumeInput.value.length);
      }
      if (jobCharCount && jobDescriptionInput) {
        jobCharCount.textContent = formatCharCount(jobDescriptionInput.value.length);
      }
    }

    function showError(message) {
      if (!errorMessage) return;
      errorMessage.textContent = message;
      errorMessage.classList.remove("hidden");
    }

    function clearError() {
      if (!errorMessage) return;
      errorMessage.textContent = "";
      errorMessage.classList.add("hidden");
    }

    function setUploadStatus(message, isError) {
      if (!uploadStatus) return;
      if (!message) {
        uploadStatus.textContent = "";
        uploadStatus.classList.add("hidden");
        uploadStatus.classList.remove("is-error");
        return;
      }
      uploadStatus.textContent = message;
      uploadStatus.classList.remove("hidden");
      uploadStatus.classList.toggle("is-error", Boolean(isError));
    }

    function hideResults() {
      if (!resultsSection) return;
      resultsSection.classList.add("hidden");
    }

    function revealResults() {
      if (!resultsSection) return;
      resultsSection.classList.remove("hidden");
    }

    function createEmptyStateItem(message) {
      const li = document.createElement("li");
      li.className = "empty-state";
      li.textContent = message;
      return li;
    }

    function normalizePriorityClass(priority) {
      const value = String(priority || "").trim().toLowerCase();
      if (value === "high") return "priority-high";
      if (value === "low") return "priority-low";
      return "priority-medium";
    }

    function renderMatchedSkills(skills) {
      if (!matchedSkillsEl) return;
      matchedSkillsEl.replaceChildren();

      if (!Array.isArray(skills) || skills.length === 0) {
        matchedSkillsEl.appendChild(
          createEmptyStateItem("No matching skills were detected in your resume.")
        );
        return;
      }

      const fragment = document.createDocumentFragment();
      skills.forEach(function (skill) {
        const isObj = skill && typeof skill === "object";
        const skillName = isObj ? skill.name : skill;
        const weight = isObj ? skill.weight : undefined;

        const li = document.createElement("li");
        li.className = "skill-item skill-item-matched";

        const nameSpan = document.createElement("span");
        nameSpan.textContent = String(skillName || "");
        li.appendChild(nameSpan);

        if (weight !== undefined && weight !== null && weight !== "") {
          const weightSpan = document.createElement("span");
          weightSpan.className = "weight-badge";
          weightSpan.textContent = "wt " + String(weight);
          li.appendChild(weightSpan);
        }

        fragment.appendChild(li);
      });

      matchedSkillsEl.appendChild(fragment);
    }

    function renderMissingSkills(skills) {
      if (!missingSkillsEl) return;
      missingSkillsEl.replaceChildren();

      if (!Array.isArray(skills) || skills.length === 0) {
        missingSkillsEl.appendChild(
          createEmptyStateItem("Great fit — no missing skills were identified for this role.")
        );
        return;
      }

      const fragment = document.createDocumentFragment();
      skills.forEach(function (skill) {
        const isObj = skill && typeof skill === "object";
        const skillName = isObj ? skill.name : skill;
        const weight = isObj ? skill.weight : undefined;
        const priority = isObj && skill.priority ? skill.priority : "Medium";

        const li = document.createElement("li");
        li.className = "skill-item skill-item-missing";

        const nameSpan = document.createElement("span");
        nameSpan.textContent = String(skillName || "");
        li.appendChild(nameSpan);

        const metaSpan = document.createElement("span");
        metaSpan.className = "skill-meta";

        if (weight !== undefined && weight !== null && weight !== "") {
          const weightSpan = document.createElement("span");
          weightSpan.className = "weight-badge";
          weightSpan.textContent = "wt " + String(weight);
          metaSpan.appendChild(weightSpan);
        }

        const prioritySpan = document.createElement("span");
        prioritySpan.className = "priority-badge " + normalizePriorityClass(priority);
        prioritySpan.textContent = String(priority);
        metaSpan.appendChild(prioritySpan);

        li.appendChild(metaSpan);
        fragment.appendChild(li);
      });

      missingSkillsEl.appendChild(fragment);
    }

    function renderSuggestions(items) {
      if (!suggestionsEl) return;
      suggestionsEl.replaceChildren();

      if (!Array.isArray(items) || items.length === 0) {
        suggestionsEl.appendChild(
          createEmptyStateItem("No additional improvement suggestions for this analysis.")
        );
        return;
      }

      const fragment = document.createDocumentFragment();
      items.forEach(function (text) {
        const li = document.createElement("li");
        li.className = "suggestion-item";
        li.textContent = String(text || "");
        fragment.appendChild(li);
      });

      suggestionsEl.appendChild(fragment);
    }

    function updateProgressBar(percentage) {
      const numeric = Number(percentage);
      const safePct = Number.isFinite(numeric) ? numeric : 0;
      const clampedWidth = Math.max(0, Math.min(100, safePct));

      if (matchPercentageEl) {
        matchPercentageEl.textContent = safePct + "%";
      }

      if (matchProgressEl) {
        matchProgressEl.style.width = clampedWidth + "%";
        matchProgressEl.classList.remove("score-high", "score-medium", "score-low");
        if (clampedWidth >= 75) {
          matchProgressEl.classList.add("score-high");
        } else if (clampedWidth >= 45) {
          matchProgressEl.classList.add("score-medium");
        } else {
          matchProgressEl.classList.add("score-low");
        }
      }

      if (progressTrackEl) {
        progressTrackEl.setAttribute("aria-valuenow", String(clampedWidth));
      }

      if (scoreSummaryText) {
        if (clampedWidth >= 80) {
          scoreSummaryText.textContent =
            "Strong alignment with the target job description.";
        } else if (clampedWidth >= 50) {
          scoreSummaryText.textContent =
            "Moderate alignment. Addressing high-priority missing skills can boost your match.";
        } else {
          scoreSummaryText.textContent =
            "Low alignment so far. Focus on highlighting relevant experience and closing priority gaps.";
        }
      }
    }

    function renderResults(result, customTimestamp) {
      const matchedList = Array.isArray(result.matchedSkills) ? result.matchedSkills : [];
      const missingList = Array.isArray(result.missingSkills) ? result.missingSkills : [];
      const suggestionList = Array.isArray(result.suggestions) ? result.suggestions : [];

      const totalSkills =
        result.totalSkills !== undefined && result.totalSkills !== null
          ? result.totalSkills
          : matchedList.length + missingList.length;
      const matchedCount =
        result.matchedCount !== undefined && result.matchedCount !== null
          ? result.matchedCount
          : matchedList.length;
      const missingCount =
        result.missingCount !== undefined && result.missingCount !== null
          ? result.missingCount
          : missingList.length;

      updateProgressBar(result.matchPercentage);

      if (totalSkillsCountEl) totalSkillsCountEl.textContent = String(totalSkills);
      if (matchedCountEl) matchedCountEl.textContent = String(matchedCount);
      if (missingCountEl) missingCountEl.textContent = String(missingCount);

      renderMatchedSkills(matchedList);
      renderMissingSkills(missingList);
      renderSuggestions(suggestionList);

      if (analysisTimestampEl) {
        analysisTimestampEl.textContent = customTimestamp || new Date().toLocaleString();
      }

      revealResults();
      if (resultsSection) {
        resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    function validateInputs(resumeText, jobDescriptionText) {
      const resumeEmpty = !resumeText || resumeText.trim().length === 0;
      const jobEmpty = !jobDescriptionText || jobDescriptionText.trim().length === 0;

      if (resumeEmpty && jobEmpty) {
        showError("Please paste both your resume and the target job description before analyzing.");
        if (resumeInput) resumeInput.focus();
        return false;
      }

      if (resumeEmpty) {
        showError("Please paste your resume text before analyzing.");
        if (resumeInput) resumeInput.focus();
        return false;
      }

      if (jobEmpty) {
        showError("Please paste the target job description before analyzing.");
        if (jobDescriptionInput) jobDescriptionInput.focus();
        return false;
      }

      return true;
    }

    async function persistMatchHistoryIfSignedIn(resumeText, jobText, result) {
      const cm = getCareerMatch();
      if (!cm.SupabaseService || !cm.HistoryService) return;
      if (!cm.SupabaseService.getCurrentUser()) return;

      try {
        await cm.HistoryService.saveAnalysis({
          resumeText: resumeText,
          jobDescriptionText: jobText,
          jobTitle: jobTitleInput ? jobTitleInput.value : "",
          result: result,
          resumeId: activeResumeId
        });
        cm.SupabaseService.showToast("Match analysis saved to your history.", "success");
      } catch (err) {
        console.warn("Unable to save match history:", err);
      }
    }

    function handleAnalyze() {
      clearError();

      const rawResume = resumeInput ? resumeInput.value : "";
      const rawJob = jobDescriptionInput ? jobDescriptionInput.value : "";

      if (!validateInputs(rawResume, rawJob)) {
        hideResults();
        return;
      }

      if (
        !window.ResumeMatcher ||
        typeof window.ResumeMatcher.analyze !== "function"
      ) {
        hideResults();
        showError(
          "The matching engine (matcher.js) is currently unavailable. Please ensure matcher.js is loaded properly."
        );
        return;
      }

      let result;
      try {
        result = window.ResumeMatcher.analyze(rawResume.trim(), rawJob.trim());
      } catch (err) {
        hideResults();
        showError(
          "An unexpected error occurred while analyzing your match: " +
            (err && err.message ? err.message : "Unknown error")
        );
        return;
      }

      if (!result || typeof result !== "object") {
        hideResults();
        showError("Analysis failed to return a valid compatibility report.");
        return;
      }

      if (result.success === false) {
        hideResults();
        showError(
          result.message ||
            result.error ||
            "No recognized skills were found in the job description. Try pasting the full requirements section."
        );
        return;
      }

      const matchedLen = Array.isArray(result.matchedSkills) ? result.matchedSkills.length : 0;
      const missingLen = Array.isArray(result.missingSkills) ? result.missingSkills.length : 0;
      const totalCount =
        result.totalSkills !== undefined && result.totalSkills !== null
          ? Number(result.totalSkills)
          : matchedLen + missingLen;

      if (totalCount === 0 && matchedLen === 0 && missingLen === 0) {
        hideResults();
        showError(
          result.message ||
            "No recognized skills were found in the job description. Please include technical skills, tools, or role qualifications."
        );
        return;
      }

      renderResults(result);

      const trimmedResume = rawResume.trim();
      const trimmedJob = rawJob.trim();
      document.dispatchEvent(
        new CustomEvent("careermatch:analyzed", {
          detail: {
            resumeText: trimmedResume,
            jobDescriptionText: trimmedJob,
            result: result,
            resumeId: activeResumeId
          }
        })
      );

      persistMatchHistoryIfSignedIn(trimmedResume, trimmedJob, result);
    }

    function handleReset() {
      if (resumeInput) resumeInput.value = "";
      if (jobDescriptionInput) jobDescriptionInput.value = "";
      if (jobTitleInput) jobTitleInput.value = "";
      if (resumeTitleInput) resumeTitleInput.value = "";
      if (resumeFileInput) resumeFileInput.value = "";
      activeResumeId = null;
      pendingUploadMeta = null;

      setUploadStatus("", false);
      updateCharCounts();
      clearError();
      hideResults();

      if (matchPercentageEl) matchPercentageEl.textContent = "0%";
      if (matchProgressEl) {
        matchProgressEl.style.width = "0%";
        matchProgressEl.classList.remove("score-high", "score-medium", "score-low");
      }
      if (progressTrackEl) {
        progressTrackEl.setAttribute("aria-valuenow", "0");
      }
      if (scoreSummaryText) {
        scoreSummaryText.textContent = DEFAULT_SUMMARY_TEXT;
      }

      if (matchedCountEl) matchedCountEl.textContent = "0";
      if (missingCountEl) missingCountEl.textContent = "0";
      if (totalSkillsCountEl) totalSkillsCountEl.textContent = "0";
      if (analysisTimestampEl) analysisTimestampEl.textContent = "—";

      if (matchedSkillsEl) matchedSkillsEl.replaceChildren();
      if (missingSkillsEl) missingSkillsEl.replaceChildren();
      if (suggestionsEl) suggestionsEl.replaceChildren();
    }

    async function saveCurrentResumeToCloud(isAutoFromUpload) {
      const cm = getCareerMatch();
      if (!cm.SupabaseService || !cm.ResumeService) return;
      if (!cm.SupabaseService.getCurrentUser()) return;

      const text = resumeInput ? resumeInput.value.trim() : "";
      if (!text) {
        showError("Paste or upload a resume before saving.");
        return;
      }

      if (saveResumeBtn) {
        saveResumeBtn.disabled = true;
        saveResumeBtn.textContent = "Saving...";
      }

      try {
        const meta = pendingUploadMeta || {};
        const saved = await cm.ResumeService.saveResume({
          title: resumeTitleInput ? resumeTitleInput.value.trim() : "",
          file: meta.file || null,
          fileType: meta.fileType || "text",
          extractedText: text,
          storeFile: storeFileCheckbox ? storeFileCheckbox.checked : true
        });

        activeResumeId = saved.resume.id;
        const skillCount = saved.skillSync ? saved.skillSync.skills.length : 0;
        const addedCount = saved.skillSync ? saved.skillSync.added : 0;

        cm.SupabaseService.showToast(
          (isAutoFromUpload ? "Uploaded & saved resume. " : "Saved resume. ") +
            skillCount +
            " skills detected (" +
            addedCount +
            " new added to My Skills).",
          "success"
        );
      } catch (err) {
        cm.SupabaseService.showToast(
          err && err.message ? err.message : "Failed to save resume.",
          "error"
        );
      } finally {
        if (saveResumeBtn) {
          saveResumeBtn.disabled = false;
          saveResumeBtn.textContent = "Save & Extract Skills";
        }
      }
    }

    async function processUploadedFile(file) {
      const cm = getCareerMatch();
      if (!cm.ResumeExtractor || !file) return;

      clearError();
      setUploadStatus("Extracting text from " + file.name + "...", false);

      try {
        const extracted = await cm.ResumeExtractor.extractFromFile(file);
        if (resumeInput) {
          resumeInput.value = extracted.text;
        }
        if (resumeTitleInput && !resumeTitleInput.value.trim()) {
          resumeTitleInput.value = file.name.replace(/\.[^.]+$/, "");
        }
        pendingUploadMeta = {
          file: file,
          fileType: extracted.fileType
        };
        activeResumeId = null;
        updateCharCounts();
        setUploadStatus(
          "Loaded " + extracted.fileName + " (" + extracted.text.length.toLocaleString() + " characters)",
          false
        );

        if (cm.SupabaseService && cm.SupabaseService.getCurrentUser()) {
          await saveCurrentResumeToCloud(true);
        }
      } catch (err) {
        setUploadStatus(err && err.message ? err.message : "Unable to extract text from file.", true);
      }
    }

    if (resumeDropZone && resumeFileInput) {
      resumeDropZone.addEventListener("click", function () {
        resumeFileInput.click();
      });

      resumeDropZone.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          resumeFileInput.click();
        }
      });

      resumeFileInput.addEventListener("change", function () {
        if (resumeFileInput.files && resumeFileInput.files[0]) {
          processUploadedFile(resumeFileInput.files[0]);
        }
      });

      resumeDropZone.addEventListener("dragover", function (event) {
        event.preventDefault();
        resumeDropZone.classList.add("is-dragover");
      });

      resumeDropZone.addEventListener("dragleave", function () {
        resumeDropZone.classList.remove("is-dragover");
      });

      resumeDropZone.addEventListener("drop", function (event) {
        event.preventDefault();
        resumeDropZone.classList.remove("is-dragover");
        const files = event.dataTransfer && event.dataTransfer.files;
        if (files && files[0]) {
          processUploadedFile(files[0]);
        }
      });
    }

    if (saveResumeBtn) {
      saveResumeBtn.addEventListener("click", function () {
        saveCurrentResumeToCloud(false);
      });
    }

    if (resumeInput) {
      resumeInput.addEventListener("input", function () {
        activeResumeId = null;
        pendingUploadMeta = null;
        updateCharCounts();
        clearError();
      });
    }

    if (jobDescriptionInput) {
      jobDescriptionInput.addEventListener("input", function () {
        updateCharCounts();
        clearError();
      });
    }

    if (analyzeBtn) {
      analyzeBtn.addEventListener("click", handleAnalyze);
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", handleReset);
    }

    if (heroCtaBtn && resumeInput) {
      heroCtaBtn.addEventListener("click", function () {
        setTimeout(function () {
          resumeInput.focus();
        }, 250);
      });
    }

    // Bridge for Dashboard and History views to load records into the Analyzer
    window.CareerMatch = window.CareerMatch || {};
    window.CareerMatch.AnalyzerBridge = {
      loadSavedResume: function (resume) {
        if (!resume) return;
        if (resumeInput) resumeInput.value = resume.extracted_text || "";
        if (resumeTitleInput) resumeTitleInput.value = resume.title || "";
        activeResumeId = resume.id || null;
        pendingUploadMeta = null;
        updateCharCounts();
        clearError();
        if (window.CareerMatch.Router) {
          window.CareerMatch.Router.navigate("analyzer");
        }
        if (window.CareerMatch.SupabaseService) {
          window.CareerMatch.SupabaseService.showToast(
            "Loaded \"" + (resume.title || "Resume") + "\" into Analyzer.",
            "info"
          );
        }
      },

      loadHistoricalAnalysis: function (item) {
        if (!item) return;
        if (resumeInput) resumeInput.value = item.resume_snapshot_text || "";
        if (jobDescriptionInput) jobDescriptionInput.value = item.job_description_text || "";
        if (jobTitleInput) jobTitleInput.value = item.job_title || "";
        activeResumeId = item.resume_id || null;
        updateCharCounts();
        clearError();

        if (window.CareerMatch.Router) {
          window.CareerMatch.Router.navigate("analyzer", { preserveScroll: true });
        }

        renderResults(
          {
            success: true,
            matchPercentage: Number(item.match_percentage) || 0,
            matchedSkills: item.matched_skills || [],
            missingSkills: item.missing_skills || [],
            totalSkills: item.total_skills || 0,
            matchedCount: item.matched_count || 0,
            missingCount: item.missing_count || 0,
            suggestions: item.suggestions || []
          },
          new Date(item.created_at).toLocaleString()
        );
      }
    };

    // Initialize modular full-stack router, views, and Supabase auth
    const cm = getCareerMatch();
    if (cm.Router) {
      if (cm.DashboardView) cm.Router.onRouteEnter("dashboard", cm.DashboardView.render);
      if (cm.SkillsView) cm.Router.onRouteEnter("skills", cm.SkillsView.render);
      if (cm.HistoryView) cm.Router.onRouteEnter("history", cm.HistoryView.render);
      if (cm.ProfileView) cm.Router.onRouteEnter("profile", cm.ProfileView.render);
    }

    if (cm.Auth && typeof cm.Auth.init === "function") {
      cm.Auth.init().then(function () {
        if (cm.Router) {
          cm.Router.init();
        }
      });
    } else if (cm.Router) {
      cm.Router.init();
    }

    updateCharCounts();
  });
})();
