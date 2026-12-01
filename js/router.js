(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var PROTECTED_ROUTES = {
    dashboard: true,
    skills: true,
    history: true,
    profile: true
  };

  var VALID_ROUTES = {
    analyzer: "viewAnalyzer",
    dashboard: "viewDashboard",
    skills: "viewSkills",
    history: "viewHistory",
    profile: "viewProfile",
    auth: "viewAuth"
  };

  var currentRoute = "analyzer";
  var intendedRoute = null;
  var routeHandlers = {};

  function parseHashRoute() {
    var hash = root.location.hash || "";
    var cleaned = hash.replace(/^#\/?/, "").split("?")[0].trim().toLowerCase();
    if (!cleaned || !VALID_ROUTES[cleaned]) {
      return "analyzer";
    }
    return cleaned;
  }

  function updateActiveNav(route) {
    var navLinks = document.querySelectorAll("[data-route-link]");
    navLinks.forEach(function (link) {
      var target = link.getAttribute("data-route-link");
      if (target === route) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("is-active");
        link.removeAttribute("aria-current");
      }
    });
  }

  function showOnlyView(viewId) {
    Object.keys(VALID_ROUTES).forEach(function (routeKey) {
      var el = document.getElementById(VALID_ROUTES[routeKey]);
      if (!el) return;
      if (VALID_ROUTES[routeKey] === viewId) {
        el.classList.remove("hidden");
      } else {
        el.classList.add("hidden");
      }
    });
  }

  function navigateTo(route, options) {
    var opts = options || {};
    var targetRoute = VALID_ROUTES[route] ? route : "analyzer";
    var SupabaseService = root.CareerMatch.SupabaseService;
    var isSignedIn = Boolean(SupabaseService && SupabaseService.getCurrentUser());

    if (PROTECTED_ROUTES[targetRoute] && !isSignedIn) {
      intendedRoute = targetRoute;
      targetRoute = "auth";
      if (root.CareerMatch.Auth && typeof root.CareerMatch.Auth.setAuthNotice === "function") {
        root.CareerMatch.Auth.setAuthNotice(
          "Please sign in or create an account to access this section."
        );
      }
    }

    currentRoute = targetRoute;
    showOnlyView(VALID_ROUTES[targetRoute]);
    updateActiveNav(targetRoute);

    var desiredHash = "#/" + targetRoute;
    if (root.location.hash !== desiredHash && !opts.fromHashChange) {
      root.location.hash = desiredHash;
    }

    if (typeof routeHandlers[targetRoute] === "function") {
      routeHandlers[targetRoute]();
    }

    if (!opts.preserveScroll) {
      root.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  var Router = {
    init: function () {
      root.addEventListener("hashchange", function () {
        var nextRoute = parseHashRoute();
        navigateTo(nextRoute, { fromHashChange: true });
      });

      document.addEventListener("click", function (event) {
        var trigger = event.target.closest("[data-route-link]");
        if (!trigger) return;
        event.preventDefault();
        var route = trigger.getAttribute("data-route-link");
        navigateTo(route);
      });

      var initial = parseHashRoute();
      navigateTo(initial, { fromHashChange: true, preserveScroll: true });
    },

    navigate: function (route, options) {
      navigateTo(route, options);
    },

    onRouteEnter: function (route, handler) {
      routeHandlers[route] = handler;
    },

    getCurrentRoute: function () {
      return currentRoute;
    },

    consumeIntendedRoute: function () {
      var target = intendedRoute;
      intendedRoute = null;
      return target;
    },

    isProtectedRoute: function (route) {
      return Boolean(PROTECTED_ROUTES[route]);
    }
  };

  root.CareerMatch.Router = Router;
})(window);
