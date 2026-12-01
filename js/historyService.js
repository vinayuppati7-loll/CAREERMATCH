(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  function deriveJobTitle(jobDescriptionText, explicitTitle) {
    var cleanExplicit = String(explicitTitle || "").trim();
    if (cleanExplicit) return cleanExplicit.slice(0, 120);

    var lines = String(jobDescriptionText || "")
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(Boolean);

    if (lines.length === 0) return "Target Role";
    var firstLine = lines[0].replace(/^(job\s*title|role|position)\s*:\s*/i, "").trim();
    if (!firstLine) return "Target Role";
    return firstLine.length > 64 ? firstLine.slice(0, 61) + "..." : firstLine;
  }

  var HistoryService = {
    deriveJobTitle: deriveJobTitle,

    saveAnalysis: async function (payload) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user || !payload || !payload.result) {
        return null;
      }

      var result = payload.result;
      var row = {
        user_id: user.id,
        resume_id: payload.resumeId || null,
        job_title: deriveJobTitle(payload.jobDescriptionText, payload.jobTitle),
        job_description_text: String(payload.jobDescriptionText || ""),
        resume_snapshot_text: String(payload.resumeText || ""),
        match_percentage: Number(result.matchPercentage) || 0,
        total_skills: Number(result.totalSkills) || 0,
        matched_count: Number(result.matchedCount) || 0,
        missing_count: Number(result.missingCount) || 0,
        matched_skills: Array.isArray(result.matchedSkills) ? result.matchedSkills : [],
        missing_skills: Array.isArray(result.missingSkills) ? result.missingSkills : [],
        suggestions: Array.isArray(result.suggestions) ? result.suggestions : []
      };

      var res = await client
        .from("match_analyses")
        .insert(row)
        .select("*")
        .single();

      if (res.error) throw res.error;
      return res.data;
    },

    listAnalyses: async function (limitCount) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) return [];

      var query = client
        .from("match_analyses")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (limitCount) {
        query = query.limit(limitCount);
      }

      var res = await query;
      if (res.error) throw res.error;
      return res.data || [];
    },

    deleteAnalysis: async function (analysisId) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) return;

      var res = await client
        .from("match_analyses")
        .delete()
        .eq("id", analysisId)
        .eq("user_id", user.id);

      if (res.error) throw res.error;
    },

    getDashboardSummary: async function () {
      var ResumeService = root.CareerMatch.ResumeService;
      var SkillsService = root.CareerMatch.SkillsService;

      var results = await Promise.all([
        ResumeService.listResumes(),
        SkillsService.listSkills(),
        this.listAnalyses(50)
      ]);

      var resumes = results[0];
      var skills = results[1];
      var analyses = results[2];

      var avgScore = 0;
      if (analyses.length > 0) {
        var total = analyses.reduce(function (sum, item) {
          return sum + Number(item.match_percentage || 0);
        }, 0);
        avgScore = Math.round((total / analyses.length) * 10) / 10;
      }

      var gapCounts = {};
      analyses.forEach(function (item) {
        var missing = Array.isArray(item.missing_skills) ? item.missing_skills : [];
        missing.forEach(function (skill) {
          var name = skill && skill.name ? skill.name : String(skill || "");
          if (!name) return;
          if (!gapCounts[name]) {
            gapCounts[name] = { name: name, count: 0, priority: skill.priority || "Medium" };
          }
          gapCounts[name].count += 1;
        });
      });

      var topGaps = Object.keys(gapCounts)
        .map(function (key) {
          return gapCounts[key];
        })
        .sort(function (a, b) {
          return b.count - a.count;
        })
        .slice(0, 6);

      return {
        resumeCount: resumes.length,
        skillCount: skills.length,
        analysisCount: analyses.length,
        averageScore: avgScore,
        recentAnalyses: analyses.slice(0, 5),
        topGaps: topGaps
      };
    }
  };

  root.CareerMatch.HistoryService = HistoryService;
})(window);
