(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var initialized = false;

  function setStatus(message, type) {
    var statusEl = document.getElementById("profileFeedback");
    if (!statusEl) return;
    if (!message) {
      statusEl.textContent = "";
      statusEl.className = "auth-feedback hidden";
      return;
    }
    statusEl.textContent = message;
    statusEl.className = "auth-feedback auth-feedback-" + (type || "success");
  }

  function bindEventsOnce() {
    if (initialized) return;
    initialized = true;

    var form = document.getElementById("profileForm");
    if (!form) return;

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      setStatus("");

      var nameInput = document.getElementById("profileFullName");
      var roleInput = document.getElementById("profileTargetRole");
      var expSelect = document.getElementById("profileExperienceLevel");
      var saveBtn = document.getElementById("profileSaveBtn");

      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving...";
      }

      try {
        await root.CareerMatch.ProfileService.updateProfile({
          full_name: nameInput ? nameInput.value : "",
          target_role: roleInput ? roleInput.value : "",
          experience_level: expSelect ? expSelect.value : "Mid-Level"
        });
        setStatus("Profile updated successfully.", "success");
        root.CareerMatch.SupabaseService.showToast("Profile saved.", "success");
      } catch (err) {
        setStatus(err && err.message ? err.message : "Failed to save profile.", "error");
      } finally {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = "Save Profile";
        }
      }
    });
  }

  var ProfileView = {
    render: async function () {
      bindEventsOnce();
      setStatus("");

      var emailInput = document.getElementById("profileEmail");
      var nameInput = document.getElementById("profileFullName");
      var roleInput = document.getElementById("profileTargetRole");
      var expSelect = document.getElementById("profileExperienceLevel");

      try {
        var profile = await root.CareerMatch.ProfileService.fetchProfile(true);
        var user = root.CareerMatch.SupabaseService.getCurrentUser();

        if (emailInput) emailInput.value = (profile && profile.email) || (user && user.email) || "";
        if (nameInput) nameInput.value = (profile && profile.full_name) || "";
        if (roleInput) roleInput.value = (profile && profile.target_role) || "";
        if (expSelect && profile && profile.experience_level) {
          expSelect.value = profile.experience_level;
        }
      } catch (err) {
        setStatus(err && err.message ? err.message : "Unable to load profile.", "error");
      }
    }
  };

  root.CareerMatch.ProfileView = ProfileView;
})(window);
