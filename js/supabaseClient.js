(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var clientInstance = null;
  var currentUser = null;
  var currentSession = null;

  function initClient() {
    var Config = root.CareerMatch.Config;
    if (!Config || !Config.isConfigured()) {
      return null;
    }
    if (!root.supabase || typeof root.supabase.createClient !== "function") {
      return null;
    }
    if (!clientInstance) {
      clientInstance = root.supabase.createClient(
        Config.SUPABASE_URL,
        Config.SUPABASE_ANON_KEY,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        }
      );
    }
    return clientInstance;
  }

  function showToast(message, type) {
    var container = document.getElementById("toastContainer");
    if (!container || !message) return;

    var toast = document.createElement("div");
    toast.className = "toast toast-" + (type || "info");
    toast.setAttribute("role", "status");
    toast.textContent = String(message);
    container.appendChild(toast);

    setTimeout(function () {
      toast.classList.add("toast-leaving");
      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 250);
    }, 3600);
  }

  var SupabaseService = {
    getClient: function () {
      return initClient();
    },

    isReady: function () {
      return Boolean(initClient());
    },

    isSdkLoaded: function () {
      return Boolean(root.supabase && typeof root.supabase.createClient === "function");
    },

    getSession: function () {
      return currentSession;
    },

    getCurrentUser: function () {
      return currentUser;
    },

    setSessionState: function (session) {
      currentSession = session || null;
      currentUser = session && session.user ? session.user : null;
    },

    showToast: showToast
  };

  root.CareerMatch.SupabaseService = SupabaseService;
})(window);
