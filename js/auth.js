(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var authMode = "login";
  var authListeners = [];

  function notifyAuthListeners(user) {
    authListeners.forEach(function (fn) {
      try {
        fn(user);
      } catch (err) {
        console.error("Auth listener error:", err);
      }
    });
  }

  function getEls() {
    return {
      guestActions: document.getElementById("headerGuestActions"),
      userMenu: document.getElementById("headerUserMenu"),
      userNameEl: document.getElementById("headerUserName"),
      userAvatarEl: document.getElementById("headerUserAvatar"),
      protectedNavItems: document.querySelectorAll("[data-auth-required]"),
      authBanner: document.getElementById("authConfigNotice"),
      authFeedback: document.getElementById("authFeedback"),
      authForm: document.getElementById("authForm"),
      authSubmitBtn: document.getElementById("authSubmitBtn"),
      authHeading: document.getElementById("authHeading"),
      authSubheading: document.getElementById("authSubheading"),
      fullNameGroup: document.getElementById("authFullNameGroup"),
      fullNameInput: document.getElementById("authFullName"),
      emailInput: document.getElementById("authEmail"),
      passwordInput: document.getElementById("authPassword"),
      tabLogin: document.getElementById("authTabLogin"),
      tabSignup: document.getElementById("authTabSignup"),
      signOutBtn: document.getElementById("signOutBtn"),
      openLoginBtn: document.getElementById("openLoginBtn"),
      openSignupBtn: document.getElementById("openSignupBtn"),
      guestSavePrompt: document.getElementById("guestSavePrompt"),
      authResumeActions: document.getElementById("authResumeActions")
    };
  }

  function setFeedback(message, type) {
    var els = getEls();
    if (!els.authFeedback) return;
    if (!message) {
      els.authFeedback.textContent = "";
      els.authFeedback.className = "auth-feedback hidden";
      return;
    }
    els.authFeedback.textContent = message;
    els.authFeedback.className = "auth-feedback auth-feedback-" + (type || "error");
  }

  function setAuthMode(mode) {
    authMode = mode === "signup" ? "signup" : "login";
    var els = getEls();
    setFeedback("");

    if (els.tabLogin) {
      els.tabLogin.classList.toggle("is-active", authMode === "login");
      els.tabLogin.setAttribute("aria-selected", authMode === "login" ? "true" : "false");
    }
    if (els.tabSignup) {
      els.tabSignup.classList.toggle("is-active", authMode === "signup");
      els.tabSignup.setAttribute("aria-selected", authMode === "signup" ? "true" : "false");
    }
    if (els.fullNameGroup) {
      els.fullNameGroup.classList.toggle("hidden", authMode !== "signup");
    }
    if (els.authHeading) {
      els.authHeading.textContent =
        authMode === "signup" ? "Create Your CareerMatch Account" : "Welcome Back to CareerMatch";
    }
    if (els.authSubheading) {
      els.authSubheading.textContent =
        authMode === "signup"
          ? "Save resumes, extract skills automatically, and track your match history."
          : "Sign in to view your dashboard, saved skills, and resume history.";
    }
    if (els.authSubmitBtn) {
      els.authSubmitBtn.textContent = authMode === "signup" ? "Create Account" : "Sign In";
    }
    if (els.passwordInput) {
      els.passwordInput.setAttribute(
        "autocomplete",
        authMode === "signup" ? "new-password" : "current-password"
      );
    }
  }

  function getInitials(name, email) {
    var source = (name || "").trim();
    if (source) {
      var parts = source.split(/\s+/);
      if (parts.length >= 2) {
        return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
      }
      return source.slice(0, 2).toUpperCase();
    }
    return (email || "U").slice(0, 2).toUpperCase();
  }

  function updateHeaderUI(user, profile) {
    var els = getEls();
    var isSignedIn = Boolean(user);

    if (els.guestActions) els.guestActions.classList.toggle("hidden", isSignedIn);
    if (els.userMenu) els.userMenu.classList.toggle("hidden", !isSignedIn);

    els.protectedNavItems.forEach(function (item) {
      item.classList.toggle("hidden", !isSignedIn);
    });

    if (els.guestSavePrompt) els.guestSavePrompt.classList.toggle("hidden", isSignedIn);
    if (els.authResumeActions) els.authResumeActions.classList.toggle("hidden", !isSignedIn);

    if (isSignedIn) {
      var displayName =
        (profile && profile.full_name && profile.full_name.trim()) ||
        (user.user_metadata && user.user_metadata.full_name) ||
        user.email ||
        "Account";
      if (els.userNameEl) els.userNameEl.textContent = displayName;
      if (els.userAvatarEl) els.userAvatarEl.textContent = getInitials(displayName, user.email);
    }
  }

  async function syncUserSession(session) {
    var SupabaseService = root.CareerMatch.SupabaseService;
    var ProfileService = root.CareerMatch.ProfileService;
    var Router = root.CareerMatch.Router;

    SupabaseService.setSessionState(session);
    var user = SupabaseService.getCurrentUser();

    if (!user) {
      if (ProfileService && typeof ProfileService.clearCache === "function") {
        ProfileService.clearCache();
      }
      updateHeaderUI(null, null);
      notifyAuthListeners(null);
      if (Router && Router.isProtectedRoute(Router.getCurrentRoute())) {
        Router.navigate("analyzer", { preserveScroll: true });
      }
      return;
    }

    var profile = null;
    if (ProfileService && typeof ProfileService.fetchProfile === "function") {
      try {
        profile = await ProfileService.fetchProfile();
      } catch (err) {
        console.warn("Unable to load profile:", err);
      }
    }

    updateHeaderUI(user, profile);
    notifyAuthListeners(user);
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    setFeedback("");

    var SupabaseService = root.CareerMatch.SupabaseService;
    var client = SupabaseService.getClient();
    if (!client) {
      setFeedback(
        "Supabase is not configured yet. Add your SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js.",
        "error"
      );
      return;
    }

    var els = getEls();
    var email = els.emailInput ? els.emailInput.value.trim() : "";
    var password = els.passwordInput ? els.passwordInput.value : "";
    var fullName = els.fullNameInput ? els.fullNameInput.value.trim() : "";

    if (!email || !password) {
      setFeedback("Please enter both your email address and password.", "error");
      return;
    }

    if (authMode === "signup" && password.length < 6) {
      setFeedback("Password must be at least 6 characters long.", "error");
      return;
    }

    if (els.authSubmitBtn) {
      els.authSubmitBtn.disabled = true;
      els.authSubmitBtn.textContent =
        authMode === "signup" ? "Creating Account..." : "Signing In...";
    }

    try {
      if (authMode === "signup") {
        var signUpRes = await client.auth.signUp({
          email: email,
          password: password,
          options: {
            data: { full_name: fullName }
          }
        });
        if (signUpRes.error) {
          setFeedback(signUpRes.error.message, "error");
          return;
        }

        if (signUpRes.data && signUpRes.data.session) {
          await syncUserSession(signUpRes.data.session);
          SupabaseService.showToast("Account created! Welcome to CareerMatch.", "success");
          if (els.authForm) els.authForm.reset();
          var targetAfterSignup =
            (root.CareerMatch.Router && root.CareerMatch.Router.consumeIntendedRoute()) ||
            "dashboard";
          root.CareerMatch.Router.navigate(targetAfterSignup);
        } else {
          setFeedback(
            "Registration successful! Please check your email inbox to confirm your account before signing in.",
            "success"
          );
          setAuthMode("login");
        }
      } else {
        var signInRes = await client.auth.signInWithPassword({
          email: email,
          password: password
        });
        if (signInRes.error) {
          setFeedback(signInRes.error.message, "error");
          return;
        }

        await syncUserSession(signInRes.data.session);
        SupabaseService.showToast("Signed in successfully.", "success");
        if (els.authForm) els.authForm.reset();
        var targetAfterLogin =
          (root.CareerMatch.Router && root.CareerMatch.Router.consumeIntendedRoute()) ||
          "dashboard";
        root.CareerMatch.Router.navigate(targetAfterLogin);
      }
    } catch (err) {
      setFeedback(err && err.message ? err.message : "Authentication request failed.", "error");
    } finally {
      if (els.authSubmitBtn) {
        els.authSubmitBtn.disabled = false;
        els.authSubmitBtn.textContent = authMode === "signup" ? "Create Account" : "Sign In";
      }
    }
  }

  async function handleSignOut() {
    var SupabaseService = root.CareerMatch.SupabaseService;
    var client = SupabaseService.getClient();
    if (client) {
      await client.auth.signOut();
    }
    await syncUserSession(null);
    SupabaseService.showToast("You have been signed out.", "info");
    if (root.CareerMatch.Router) {
      root.CareerMatch.Router.navigate("analyzer");
    }
  }

  var Auth = {
    init: async function () {
      var els = getEls();
      var SupabaseService = root.CareerMatch.SupabaseService;

      if (els.tabLogin) {
        els.tabLogin.addEventListener("click", function () {
          setAuthMode("login");
        });
      }
      if (els.tabSignup) {
        els.tabSignup.addEventListener("click", function () {
          setAuthMode("signup");
        });
      }
      if (els.openLoginBtn) {
        els.openLoginBtn.addEventListener("click", function () {
          setAuthMode("login");
          root.CareerMatch.Router.navigate("auth");
        });
      }
      if (els.openSignupBtn) {
        els.openSignupBtn.addEventListener("click", function () {
          setAuthMode("signup");
          root.CareerMatch.Router.navigate("auth");
        });
      }
      if (els.authForm) {
        els.authForm.addEventListener("submit", handleFormSubmit);
      }
      if (els.signOutBtn) {
        els.signOutBtn.addEventListener("click", handleSignOut);
      }

      var client = SupabaseService.getClient();
      if (!client) {
        if (els.authBanner) {
          els.authBanner.classList.remove("hidden");
        }
        updateHeaderUI(null, null);
        return;
      }

      if (els.authBanner) {
        els.authBanner.classList.add("hidden");
      }

      try {
        var sessionRes = await client.auth.getSession();
        await syncUserSession(sessionRes.data ? sessionRes.data.session : null);
      } catch (err) {
        console.warn("Session check error:", err);
        updateHeaderUI(null, null);
      }

      client.auth.onAuthStateChange(function (_event, session) {
        syncUserSession(session);
      });
    },

    openAuth: function (mode) {
      setAuthMode(mode || "login");
      if (root.CareerMatch.Router) {
        root.CareerMatch.Router.navigate("auth");
      }
    },

    setAuthNotice: function (message) {
      setFeedback(message, "info");
    },

    refreshHeader: function (profile) {
      var user = root.CareerMatch.SupabaseService.getCurrentUser();
      updateHeaderUI(user, profile);
    },

    onAuthChange: function (callback) {
      if (typeof callback === "function") {
        authListeners.push(callback);
      }
    }
  };

  root.CareerMatch.Auth = Auth;
})(window);
