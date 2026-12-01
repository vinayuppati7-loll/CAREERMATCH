(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  function sanitizeFilename(filename) {
    return String(filename || "resume")
      .replace(/[^A-Za-z0-9._-]/g, "_")
      .replace(/_+/g, "_")
      .slice(0, 100);
  }

  function generateUuid() {
    if (root.crypto && typeof root.crypto.randomUUID === "function") {
      return root.crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  var ResumeService = {
    listResumes: async function () {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) return [];

      var res = await client
        .from("resumes")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (res.error) throw res.error;
      return res.data || [];
    },

    saveResume: async function (options) {
      var opts = options || {};
      var SupabaseService = root.CareerMatch.SupabaseService;
      var SkillsService = root.CareerMatch.SkillsService;
      var Config = root.CareerMatch.Config;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();

      if (!client || !user) {
        throw new Error("Please sign in to save resumes to your account.");
      }

      var text = String(opts.extractedText || "").trim();
      if (!text) {
        throw new Error("Resume text cannot be empty.");
      }

      var resumeId = generateUuid();
      var storagePath = null;
      var file = opts.file || null;

      if (file && opts.storeFile !== false) {
        var bucket = (Config && Config.STORAGE_BUCKET) || "resumes";
        var objectPath = user.id + "/" + resumeId + "/" + sanitizeFilename(file.name);
        var uploadRes = await client.storage.from(bucket).upload(objectPath, file, {
          cacheControl: "3600",
          upsert: false
        });
        if (!uploadRes.error) {
          storagePath = objectPath;
        } else {
          console.warn("Storage upload skipped/failed:", uploadRes.error.message);
        }
      }

      var extractedSkills = SkillsService
        ? SkillsService.extractCanonicalSkills(text)
        : [];

      var title =
        String(opts.title || "").trim() ||
        (file && file.name ? file.name.replace(/\.[^.]+$/, "") : "") ||
        "Resume " + new Date().toLocaleDateString();

      var insertRes = await client
        .from("resumes")
        .insert({
          id: resumeId,
          user_id: user.id,
          title: title,
          original_filename: file ? file.name : null,
          file_type: opts.fileType || "text",
          file_size_bytes: file ? file.size : null,
          storage_path: storagePath,
          extracted_text: text,
          char_count: text.length,
          extracted_skills: extractedSkills,
          is_default: Boolean(opts.isDefault)
        })
        .select("*")
        .single();

      if (insertRes.error) {
        if (storagePath) {
          await client.storage.from(Config.STORAGE_BUCKET).remove([storagePath]);
        }
        throw insertRes.error;
      }

      var syncResult = { added: 0, skills: extractedSkills };
      if (SkillsService && typeof SkillsService.syncExtractedSkills === "function") {
        try {
          syncResult = await SkillsService.syncExtractedSkills(text, resumeId);
        } catch (err) {
          console.warn("Skill sync warning:", err);
        }
      }

      return {
        resume: insertRes.data,
        skillSync: syncResult
      };
    },

    setDefaultResume: async function (resumeId) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user) return;

      await client
        .from("resumes")
        .update({ is_default: false })
        .eq("user_id", user.id);

      var res = await client
        .from("resumes")
        .update({ is_default: true })
        .eq("id", resumeId)
        .eq("user_id", user.id)
        .select("*")
        .single();

      if (res.error) throw res.error;

      await client
        .from("profiles")
        .update({ default_resume_id: resumeId })
        .eq("id", user.id);

      if (root.CareerMatch.ProfileService) {
        await root.CareerMatch.ProfileService.fetchProfile(true);
      }

      return res.data;
    },

    getSignedDownloadUrl: async function (storagePath) {
      if (!storagePath) return null;
      var SupabaseService = root.CareerMatch.SupabaseService;
      var Config = root.CareerMatch.Config;
      var client = SupabaseService.getClient();
      if (!client) return null;

      var res = await client.storage
        .from((Config && Config.STORAGE_BUCKET) || "resumes")
        .createSignedUrl(storagePath, 120);

      if (res.error) throw res.error;
      return res.data ? res.data.signedUrl : null;
    },

    deleteResume: async function (resume) {
      var SupabaseService = root.CareerMatch.SupabaseService;
      var Config = root.CareerMatch.Config;
      var client = SupabaseService.getClient();
      var user = SupabaseService.getCurrentUser();
      if (!client || !user || !resume) return;

      if (resume.storage_path) {
        await client.storage
          .from((Config && Config.STORAGE_BUCKET) || "resumes")
          .remove([resume.storage_path]);
      }

      var res = await client
        .from("resumes")
        .delete()
        .eq("id", resume.id)
        .eq("user_id", user.id);

      if (res.error) throw res.error;
    }
  };

  root.CareerMatch.ResumeService = ResumeService;
})(window);
