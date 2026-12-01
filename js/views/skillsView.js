(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var allSkills = [];
  var activeFilter = "all";
  var initialized = false;

  function updateSummaryCounts() {
    var totalEl = document.getElementById("skillsTotalCount");
    var autoEl = document.getElementById("skillsAutoCount");
    var manualEl = document.getElementById("skillsManualCount");

    var autoCount = allSkills.filter(function (s) {
      return s.source === "auto";
    }).length;
    var manualCount = allSkills.length - autoCount;

    if (totalEl) totalEl.textContent = String(allSkills.length);
    if (autoEl) autoEl.textContent = String(autoCount);
    if (manualEl) manualEl.textContent = String(manualCount);
  }

  function renderSkillsGrid() {
    var grid = document.getElementById("mySkillsGrid");
    if (!grid) return;
    grid.replaceChildren();

    var filtered = allSkills.filter(function (skill) {
      if (activeFilter === "all") return true;
      return skill.source === activeFilter;
    });

    if (filtered.length === 0) {
      var empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent =
        allSkills.length === 0
          ? "No skills saved yet. Upload or save a resume to auto-extract skills, or add skills manually above."
          : "No skills match the selected filter.";
      grid.appendChild(empty);
      return;
    }

    var fragment = document.createDocumentFragment();
    var levels = ["Beginner", "Intermediate", "Advanced", "Expert"];

    filtered.forEach(function (skill) {
      var card = document.createElement("div");
      card.className = "saved-skill-card";

      var top = document.createElement("div");
      top.className = "saved-skill-top";

      var title = document.createElement("span");
      title.className = "saved-skill-name";
      title.textContent = skill.skill_name;

      var sourceBadge = document.createElement("span");
      sourceBadge.className =
        "source-badge " + (skill.source === "auto" ? "source-auto" : "source-manual");
      sourceBadge.textContent = skill.source === "auto" ? "Auto-extracted" : "Manual";

      top.appendChild(title);
      top.appendChild(sourceBadge);

      var controls = document.createElement("div");
      controls.className = "saved-skill-controls";

      var select = document.createElement("select");
      select.className = "select-input select-sm";
      select.setAttribute("aria-label", "Proficiency for " + skill.skill_name);
      levels.forEach(function (lvl) {
        var opt = document.createElement("option");
        opt.value = lvl;
        opt.textContent = lvl;
        if (skill.proficiency === lvl) opt.selected = true;
        select.appendChild(opt);
      });

      select.addEventListener("change", async function () {
        try {
          var updated = await root.CareerMatch.SkillsService.updateSkillProficiency(
            skill.id,
            select.value
          );
          skill.proficiency = updated.proficiency;
          root.CareerMatch.SupabaseService.showToast(
            "Updated " + skill.skill_name + " to " + updated.proficiency + ".",
            "success"
          );
        } catch (err) {
          root.CareerMatch.SupabaseService.showToast(
            err && err.message ? err.message : "Failed to update skill.",
            "error"
          );
        }
      });

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-danger-ghost btn-sm";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", async function () {
        removeBtn.disabled = true;
        try {
          await root.CareerMatch.SkillsService.deleteSkill(skill.id);
          allSkills = allSkills.filter(function (s) {
            return s.id !== skill.id;
          });
          updateSummaryCounts();
          renderSkillsGrid();
          root.CareerMatch.SupabaseService.showToast(
            "Removed " + skill.skill_name + ".",
            "info"
          );
        } catch (err) {
          removeBtn.disabled = false;
          root.CareerMatch.SupabaseService.showToast(
            err && err.message ? err.message : "Failed to remove skill.",
            "error"
          );
        }
      });

      controls.appendChild(select);
      controls.appendChild(removeBtn);

      card.appendChild(top);
      card.appendChild(controls);
      fragment.appendChild(card);
    });

    grid.appendChild(fragment);
  }

  function bindEventsOnce() {
    if (initialized) return;
    initialized = true;

    var addForm = document.getElementById("addSkillForm");
    var skillInput = document.getElementById("newSkillInput");
    var profSelect = document.getElementById("newSkillProficiency");
    var filterBtns = document.querySelectorAll("[data-skill-filter]");
    var syncBtn = document.getElementById("syncFromActiveResumeBtn");

    if (addForm) {
      addForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        var raw = skillInput ? skillInput.value.trim() : "";
        if (!raw) return;

        try {
          await root.CareerMatch.SkillsService.addManualSkill(
            raw,
            profSelect ? profSelect.value : "Intermediate"
          );
          if (skillInput) skillInput.value = "";
          root.CareerMatch.SupabaseService.showToast("Skill saved to your profile.", "success");
          await SkillsView.render();
        } catch (err) {
          root.CareerMatch.SupabaseService.showToast(
            err && err.message ? err.message : "Unable to add skill.",
            "error"
          );
        }
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-skill-filter") || "all";
        filterBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        renderSkillsGrid();
      });
    });

    if (syncBtn) {
      syncBtn.addEventListener("click", async function () {
        var resumeBox = document.getElementById("resumeInput");
        var text = resumeBox ? resumeBox.value.trim() : "";
        if (!text) {
          root.CareerMatch.SupabaseService.showToast(
            "Paste or upload a resume in the Analyzer first to extract skills.",
            "info"
          );
          return;
        }
        syncBtn.disabled = true;
        try {
          var res = await root.CareerMatch.SkillsService.syncExtractedSkills(text, null);
          root.CareerMatch.SupabaseService.showToast(
            "Scanned resume: " + res.skills.length + " skills detected (" + res.added + " newly added).",
            "success"
          );
          await SkillsView.render();
        } catch (err) {
          root.CareerMatch.SupabaseService.showToast(
            err && err.message ? err.message : "Skill sync failed.",
            "error"
          );
        } finally {
          syncBtn.disabled = false;
        }
      });
    }
  }

  var SkillsView = {
    render: async function () {
      bindEventsOnce();
      var grid = document.getElementById("mySkillsGrid");
      if (grid) grid.textContent = "Loading your skills...";

      try {
        allSkills = await root.CareerMatch.SkillsService.listSkills();
        updateSummaryCounts();
        renderSkillsGrid();
      } catch (err) {
        if (grid) {
          grid.replaceChildren();
          var p = document.createElement("p");
          p.className = "empty-state";
          p.textContent = "Unable to load skills: " + (err && err.message ? err.message : "Unknown error");
          grid.appendChild(p);
        }
      }
    }
  };

  root.CareerMatch.SkillsView = SkillsView;
})(window);
