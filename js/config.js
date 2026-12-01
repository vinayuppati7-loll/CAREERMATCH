(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var Config = {
    // Replace these placeholders with your Supabase Project URL and Anon Public Key
    // from Project Settings -> API in the Supabase Dashboard.
    SUPABASE_URL: "https://zmxpgxfjapeexodrkeeh.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_xzIx18zrF8e_eN8mdqUCgg_QTTFWMJp",
    STORAGE_BUCKET: "resumes",
    MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024,

    isConfigured: function () {
      return (
        typeof this.SUPABASE_URL === "string" &&
        typeof this.SUPABASE_ANON_KEY === "string" &&
        this.SUPABASE_URL.indexOf("https://") === 0 &&
        this.SUPABASE_URL !== "YOUR_SUPABASE_URL" &&
        this.SUPABASE_ANON_KEY.length > 20 &&
        this.SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY"
      );
    }
  };

  root.CareerMatch.Config = Config;
})(window);
