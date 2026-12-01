(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var SkillsService = {
    extractCanonicalSkills: function (text) {
      if (
        !root.ResumeMatcher ||
        typeof root.ResumeMatcher.extractSkills !== "function"
      ) {
        return [];
      }
      return root.ResumeMatcher.extractSkills(String(text || ""));
    },

    normalizeSkillName: function (rawName) {
      var trimmed = String(rawName || "").trim();
      if (!trimmed) return "";
      if (
        root.ResumeMatcher &&
        typeof root.ResumeMatcher.normalizeSkill === "function"
      ) {
        return root.ResumeMatcher.normalizeSkill(trimmed);
      }
      return trimmed;
    },

    listSkills: async function () {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) return [];

      var res = await client
        .from("user_skills")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (res.error) throw res.error;
      return res.data || [];
    },

    syncExtractedSkills: async function (resumeText, sourceResumeId) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) return { added: 0, skills: [] };

      var extracted = this.extractCanonicalSkills(resumeText);
      if (extracted.length === 0) {
        return { added: 0, skills: [] };
      }

      var rows = extracted.map(function (skillName) {
        return {
          user_id: user.id,
          skill_name: skillName,
          normalized_name: skillName.toLowerCase(),
          source: "auto",
          proficiency: "Intermediate",
          source_resume_id: sourceResumeId || null
        };
      });

      var res = await client
        .from("user_skills")
        .upsert(rows, {
          onConflict: "user_id,normalized_name",
          ignoreDuplicates: true
        })
        .select("*");

      if (res.error) throw res.error;
      return {
        added: (res.data || []).length,
        skills: extracted
      };
    },

    addManualSkill: async function (rawSkill, proficiency) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) {
        throw new Error("You must be signed in to add skills.");
      }

      var canonical = this.normalizeSkillName(rawSkill);
      if (!canonical) {
        throw new Error("Please enter a valid skill name.");
      }

      var row = {
        user_id: user.id,
        skill_name: canonical,
        normalized_name: canonical.toLowerCase(),
        source: "manual",
        proficiency: proficiency || "Intermediate"
      };

      var res = await client
        .from("user_skills")
        .upsert(row, { onConflict: "user_id,normalized_name" })
        .select("*")
        .single();

      if (res.error) throw res.error;
      return res.data;
    },

    updateSkillProficiency: async function (skillId, proficiency) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) {
        throw new Error("You must be signed in to update skills.");
      }

      var res = await client
        .from("user_skills")
        .update({ proficiency: proficiency })
        .eq("id", skillId)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (res.error) throw res.error;
      return res.data;
    },

    deleteSkill: async function (skillId) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) {
        throw new Error("You must be signed in to remove skills.");
      }

      var res = await client
        .from("user_skills")
        .delete()
        .eq("id", skillId)
        .eq("user_id", user.id);

      if (res.error) throw res.error;
    }
  };

  root.CareerMatch.SkillsService = SkillsService;
})(window);
