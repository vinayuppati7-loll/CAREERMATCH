(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var cachedProfile = null;

  var ProfileService = {
    getCachedProfile: function () {
      return cachedProfile;
    },

    clearCache: function () {
      cachedProfile = null;
    },

    fetchProfile: async function (forceRefresh) {
      if (cachedProfile && !forceRefresh) {
        return cachedProfile;
      }

      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) return null;

      var res = await client
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (res.error) {
        throw res.error;
      }

      if (!res.data) {
        var insertRes = await client
          .from("profiles")
          .upsert({
            id: user.id,
            email: user.email || "",
            full_name: (user.user_metadata && user.user_metadata.full_name) || ""
          })
          .select("*")
          .single();
        if (insertRes.error) {
          throw insertRes.error;
        }
        cachedProfile = insertRes.data;
        return cachedProfile;
      }

      cachedProfile = res.data;
      return cachedProfile;
    },

    updateProfile: async function (updates) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) {
        throw new Error("You must be signed in to update your profile.");
      }

      var payload = {
        full_name: String(updates.full_name || "").trim(),
        target_role: String(updates.target_role || "").trim(),
        experience_level: updates.experience_level || "Mid-Level"
      };

      var res = await client
        .from("profiles")
        .update(payload)
        .eq("id", user.id)
        .select("*")
        .single();

      if (res.error) {
        throw res.error;
      }

      cachedProfile = res.data;
      if (root.CareerMatch.Auth && typeof root.CareerMatch.Auth.refreshHeader === "function") {
        root.CareerMatch.Auth.refreshHeader(cachedProfile);
      }
      return cachedProfile;
    }
  };

  root.CareerMatch.ProfileService = ProfileService;
})(window);
