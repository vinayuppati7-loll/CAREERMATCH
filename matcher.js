(function (root) {
  "use strict";

  /**
   * Canonical skill definitions ordered from most specific / longest phrases
   * to shorter / single-token terms so compound names mask inner substrings.
   */
  var SKILL_DEFINITIONS = [
    // Multi-word and dotted/compound skills first
    {
      canonical: "Tailwind CSS",
      patterns: ["tailwind css", "tailwindcss", "tailwind"]
    },
    {
      canonical: "Spring Boot",
      patterns: ["spring boot", "springboot"]
    },
    {
      canonical: "Machine Learning",
      patterns: ["machine learning", "machine-learning", "ml"]
    },
    {
      canonical: "Deep Learning",
      patterns: ["deep learning", "deep-learning", "dl"]
    },
    {
      canonical: "Data Structures",
      patterns: ["data structures", "data structure", "data-structures", "data-structure"]
    },
    {
      canonical: "REST API",
      patterns: ["restful apis", "restful api", "rest apis", "rest api", "rest-api", "restful"]
    },
    {
      canonical: "PostgreSQL",
      patterns: ["postgresql", "postgre sql", "postgres"]
    },
    {
      canonical: "MongoDB",
      patterns: ["mongodb", "mongo db", "mongo"]
    },
    {
      canonical: "Express.js",
      patterns: ["express.js", "expressjs", "express js", "express"]
    },
    {
      canonical: "Next.js",
      patterns: ["next.js", "nextjs", "next js"]
    },
    {
      canonical: "Node.js",
      patterns: ["node.js", "nodejs", "node js"]
    },
    {
      canonical: "JavaScript",
      patterns: [
        "es6 javascript",
        "vanilla javascript",
        "javascript",
        "java script",
        "ecmascript",
        "vanilla js",
        "js",
        "es6+",
        "es6",
        "es2015",
        "es2016",
        "es2017",
        "es2018",
        "es2019",
        "es2020",
        "es2021",
        "es2022",
        "es2023"
      ]
    },
    {
      canonical: "TypeScript",
      patterns: ["typescript", "ts"]
    },
    {
      canonical: "React",
      patterns: ["react.js", "reactjs", "react js", "react"]
    },
    {
      canonical: "Angular",
      patterns: ["angular.js", "angularjs", "angular js", "angular"]
    },
    {
      canonical: "Vue",
      patterns: ["vue.js", "vuejs", "vue js", "vue"]
    },
    {
      canonical: "GitHub",
      patterns: ["github", "git hub"]
    },
    {
      canonical: "GraphQL",
      patterns: ["graphql", "graph ql"]
    },
    {
      canonical: "TensorFlow",
      patterns: ["tensorflow", "tensor flow"]
    },
    {
      canonical: "PyTorch",
      patterns: ["pytorch", "py torch"]
    },
    {
      canonical: "SQLite",
      patterns: ["sqlite3", "sqlite", "sql lite"]
    },
    {
      canonical: "MySQL",
      patterns: ["mysql", "my sql"]
    },
    {
      canonical: "AWS",
      patterns: ["amazon web services", "aws"]
    },
    {
      canonical: "Azure",
      patterns: ["microsoft azure", "ms azure", "azure"]
    },
    {
      canonical: "GCP",
      patterns: ["google cloud platform", "google cloud", "gcp"]
    },
    {
      canonical: "Excel",
      patterns: ["microsoft excel", "ms excel", "excel"]
    },
    {
      canonical: "HTML",
      patterns: ["html5", "html 5", "hypertext markup language", "html"]
    },
    {
      canonical: "CSS",
      patterns: ["css3", "css 3", "cascading style sheets", "css"]
    },
    {
      canonical: "C++",
      patterns: ["c++", "c plus plus", "cpp"]
    },
    {
      canonical: "C#",
      patterns: ["c#", "c-sharp", "c sharp", "csharp"]
    },
    {
      canonical: "Python",
      patterns: ["python3", "python2", "python"]
    },
    {
      canonical: "Java",
      patterns: ["java"]
    },
    {
      canonical: "PHP",
      patterns: ["php"]
    },
    {
      canonical: "Go",
      patterns: ["golang", "go"]
    },
    {
      canonical: "Rust",
      patterns: ["rust"]
    },
    {
      canonical: "Ruby",
      patterns: ["ruby"]
    },
    {
      canonical: "Bootstrap",
      patterns: ["bootstrap"]
    },
    {
      canonical: "Django",
      patterns: ["django"]
    },
    {
      canonical: "Flask",
      patterns: ["flask"]
    },
    {
      canonical: "Redis",
      patterns: ["redis"]
    },
    {
      canonical: "SQL",
      patterns: ["structured query language", "sql"]
    },
    {
      canonical: "Git",
      patterns: ["git"]
    },
    {
      canonical: "Docker",
      patterns: ["docker"]
    },
    {
      canonical: "Kubernetes",
      patterns: ["kubernetes", "k8s"]
    },
    {
      canonical: "Linux",
      patterns: ["linux"]
    },
    {
      canonical: "Algorithms",
      patterns: ["algorithms", "algorithm"]
    },
    {
      canonical: "Figma",
      patterns: ["figma"]
    },
    {
      canonical: "C",
      patterns: ["c language", "c programming", "ansi c", "c"]
    }
  ];

  // Tokens that should mask spans so shorter skills (e.g. SQL inside NoSQL) do not falsely match.
  var EXCLUSION_MASKS = ["nosql", "no-sql", "t-sql", "objective-c", "objective c"];

  // Lookup map from lowercase alias/canonical form -> canonical name.
  var ALIAS_MAP = {};
  (function buildAliasMap() {
    for (var i = 0; i < SKILL_DEFINITIONS.length; i++) {
      var def = SKILL_DEFINITIONS[i];
      ALIAS_MAP[def.canonical.toLowerCase()] = def.canonical;
      for (var j = 0; j < def.patterns.length; j++) {
        ALIAS_MAP[def.patterns[j].toLowerCase()] = def.canonical;
      }
    }
  })();

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Build ordered matcher specs sorted by pattern length descending so longer matches win.
  var MATCHER_SPECS = (function buildMatcherSpecs() {
    var specs = [];
    var i, j, pat;

    for (i = 0; i < EXCLUSION_MASKS.length; i++) {
      pat = EXCLUSION_MASKS[i];
      specs.push({
        canonical: null,
        pattern: pat,
        regex: new RegExp(escapeRegex(pat), "gi")
      });
    }

    for (i = 0; i < SKILL_DEFINITIONS.length; i++) {
      var def = SKILL_DEFINITIONS[i];
      for (j = 0; j < def.patterns.length; j++) {
        pat = def.patterns[j];
        var patLower = pat.toLowerCase();
        // Allow optional attached/spaced version suffix when matching in text (e.g. React 18, Python 3.12, Node.js 20, Java 21, MySQL 8)
        var versionSuffix = "(?:[ \\t]+v?\\d+(?:\\.\\d+)*\\+?)?";
        // Avoid swallowing digits on single-letter "c" unless known C standards, or on "go" unless versioned like Go 1.21
        if (patLower === "c") {
          versionSuffix = "(?:(?:89|99|11|17|23))?";
        } else if (patLower === "go") {
          versionSuffix = "(?:[ \\t]+v?1\\.\\d+(?:\\.\\d+)?)?";
        }
        var body = escapeRegex(pat).replace(/\\ /g, "\\s+");
        specs.push({
          canonical: def.canonical,
          pattern: patLower,
          regex: new RegExp(body + versionSuffix, "gi")
        });
      }
    }

    specs.sort(function (a, b) {
      if (b.pattern.length !== a.pattern.length) {
        return b.pattern.length - a.pattern.length;
      }
      // Prefer exclusion masks on equal length
      if (a.canonical === null && b.canonical !== null) return -1;
      if (b.canonical === null && a.canonical !== null) return 1;
      return 0;
    });

    return specs;
  })();

  function isWordOrTechChar(ch) {
    return /[A-Za-z0-9_+#]/.test(ch);
  }

  function hasValidBoundaries(text, start, end, patternLower) {
    var prevChar = start > 0 ? text.charAt(start - 1) : "";
    var nextChar = end < text.length ? text.charAt(end) : "";

    if (prevChar && isWordOrTechChar(prevChar)) {
      return false;
    }
    if (nextChar && isWordOrTechChar(nextChar)) {
      return false;
    }

    // Prevent ".js", ".ts", ".py" filename extensions from matching JS or TS
    if ((patternLower === "js" || patternLower === "ts") && prevChar === ".") {
      return false;
    }

    // Prevent hyphenated English or product compounds from matching short tokens like C or Go
    if (patternLower === "c" || patternLower === "go") {
      if (prevChar === "-" || nextChar === "-") {
        return false;
      }
    }

    // Prevent "c.something" (e.g. abbreviations) while still allowing sentence-ending "C."
    if (patternLower === "c" && nextChar === ".") {
      var afterDot = end + 1 < text.length ? text.charAt(end + 1) : "";
      if (afterDot && /[A-Za-z0-9]/.test(afterDot)) {
        return false;
      }
    }

    return true;
  }

  // Contextual guards for words that are also common English verbs/words
  function passesContextGuard(text, start, end, matchedText, patternLower) {
    var before = text.slice(Math.max(0, start - 28), start);
    var after = text.slice(end, Math.min(text.length, end + 28));

    if (patternLower === "go") {
      // Only guard lowercase "go" so explicit "Go" / "GO" always counts unless hyphenated (handled above)
      if (matchedText.slice(0, 2) === "go") {
        if (/(?:\b(?:to|will|can|could|should|would|must|may|might|let's|lets|don't|dont|won't|wont|ready to|able to))\s+$/i.test(before)) {
          return false;
        }
        if (/^\s+(?:to|through|beyond|above|ahead|into|out|back|live|on|far|wrong|well|badly|away|over|down|up)\b/i.test(after)) {
          return false;
        }
      }
    }

    if (patternLower === "express") {
      if (/(?:\b(?:to|can|could|must|will|would|should))\s+$/i.test(before)) {
        return false;
      }
      if (/^\s+(?:interest|opinion|opinions|views|yourself|yourselves|our|your|my|their|consent|delivery|shipping|lane|way|gratitude|concerns)\b/i.test(after)) {
        return false;
      }
    }

    if (patternLower === "excel") {
      if (/(?:\b(?:to|will|can|could|must|should|would|help you|you'll|you will))\s+$/i.test(before)) {
        return false;
      }
      if (/^\s+(?:at|in)\b/i.test(after) && matchedText === "excel") {
        return false;
      }
    }

    return true;
  }

  function overlapsAny(consumed, start, end) {
    for (var i = 0; i < consumed.length; i++) {
      if (start < consumed[i].end && end > consumed[i].start) {
        return true;
      }
    }
    return false;
  }

  /**
   * Find all non-overlapping skill occurrences in text, sorted by start position.
   * Each entry: { name: string, start: number, end: number }
   */
  function findSkillMatches(text) {
    if (typeof text !== "string" || !text.trim()) {
      return [];
    }

    var consumed = [];
    var matches = [];

    for (var i = 0; i < MATCHER_SPECS.length; i++) {
      var spec = MATCHER_SPECS[i];
      spec.regex.lastIndex = 0;
      var m;
      while ((m = spec.regex.exec(text)) !== null) {
        var start = m.index;
        var end = start + m[0].length;

        if (overlapsAny(consumed, start, end)) {
          continue;
        }
        if (!hasValidBoundaries(text, start, end, spec.pattern)) {
          continue;
        }
        if (spec.canonical !== null && !passesContextGuard(text, start, end, m[0], spec.pattern)) {
          continue;
        }

        consumed.push({ start: start, end: end });
        if (spec.canonical !== null) {
          matches.push({
            name: spec.canonical,
            start: start,
            end: end
          });
        }
      }
    }

    matches.sort(function (a, b) {
      return a.start - b.start;
    });

    return matches;
  }

  /**
   * Normalize a single skill name (handling case, aliases, and version suffixes).
   * @param {string} skill
   * @returns {string}
   */
  function normalizeSkill(skill) {
    if (typeof skill !== "string") {
      return "";
    }

    var cleaned = skill.trim().replace(/\s+/g, " ");
    if (!cleaned) {
      return "";
    }

    var lower = cleaned.toLowerCase();
    if (ALIAS_MAP[lower]) {
      return ALIAS_MAP[lower];
    }

    // Strip parenthesized version/qualifier like "JavaScript (ES6)" or "React (v18)"
    var stripped = lower.replace(/\s*\((?:v|es)?\d+(?:\.\d+)*\+?\)$/, "").trim();
    if (ALIAS_MAP[stripped]) {
      return ALIAS_MAP[stripped];
    }

    // Strip leading ES version prefix before JavaScript (e.g. "ES6 JavaScript", "ES2022 JS")
    var withoutEsPrefix = stripped.replace(/^es\d+\+?\s+/, "").trim();
    if (ALIAS_MAP[withoutEsPrefix]) {
      return ALIAS_MAP[withoutEsPrefix];
    }

    // Strip trailing version suffix (e.g. "React 18", "Python 3.12", "Node.js v20", "Java 21", "MySQL 8")
    var withoutVersion = withoutEsPrefix.replace(/\s+v?\d+(?:\.\d+)*\+?$/, "").trim();
    if (ALIAS_MAP[withoutVersion]) {
      return ALIAS_MAP[withoutVersion];
    }

    // Strip attached version numbers for known bases (e.g. "Python3.12", "MySQL8", "PHP8.2")
    var withoutAttachedVersion = withoutEsPrefix.replace(/v?\d+(?:\.\d+)*\+?$/, "").trim();
    if (withoutAttachedVersion && ALIAS_MAP[withoutAttachedVersion]) {
      return ALIAS_MAP[withoutAttachedVersion];
    }

    return cleaned;
  }

  /**
   * Extract unique canonical skills from plain text in order of first appearance.
   * @param {string} text
   * @returns {string[]}
   */
  function extractSkills(text) {
    var matches = findSkillMatches(text);
    var seen = {};
    var result = [];

    for (var i = 0; i < matches.length; i++) {
      var name = matches[i].name;
      if (!seen[name]) {
        seen[name] = true;
        result.push(name);
      }
    }

    return result;
  }

  // Importance keyword patterns (ordered by specificity)
  var WEIGHT_3_PATTERN = /\b(?:required|requirements?|requires|must[- ]haves?|must\s+know|must\s+be\s+(?:proficient|experienced|skilled)|must\s+possess|essentials?|mandatory|critical|core\s+(?:skills?|requirements?))\b/gi;
  var WEIGHT_2_PATTERN = /\b(?:preferred|preferable|preferably|desirable|desired|nice[- ]to[- ]have|good[- ]to[- ]have|bonus|a\s+plus|plus|advantageous|advantage|beneficial|helpful|recommended|ideally|ideal|optional)\b/gi;
  var NEUTRAL_HEADER_PATTERN = /^\s*(?:other(?:\s+skills?)?|additional(?:\s+skills?)?|responsibilities|about(?:\s+(?:the\s+role|us))?|benefits|overview|summary|qualifications|skills)\s*:/i;

  function findImportanceIndicators(segmentText) {
    var indicators = [];
    var m;

    WEIGHT_3_PATTERN.lastIndex = 0;
    while ((m = WEIGHT_3_PATTERN.exec(segmentText)) !== null) {
      indicators.push({
        weight: 3,
        start: m.index,
        end: m.index + m[0].length
      });
    }

    WEIGHT_2_PATTERN.lastIndex = 0;
    while ((m = WEIGHT_2_PATTERN.exec(segmentText)) !== null) {
      indicators.push({
        weight: 2,
        start: m.index,
        end: m.index + m[0].length
      });
    }

    indicators.sort(function (a, b) {
      return a.start - b.start;
    });

    return indicators;
  }

  /**
   * Split job description into lines and sentence/clause segments while preserving
   * dots in technical terms (Node.js, React.js, Python 3.12, etc.).
   */
  function splitIntoSegments(text) {
    var lines = text.split(/\r?\n/);
    var segments = [];

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!line.trim()) {
        segments.push({ text: "", isBlankLine: true, isNewLineStart: true });
        continue;
      }

      // Split on semicolons or sentence-ending periods (not digits like 3.12, not .js)
      var start = 0;
      var firstInLine = true;
      for (var idx = 0; idx < line.length; idx++) {
        var ch = line.charAt(idx);
        var shouldSplit = false;

        if (ch === ";") {
          shouldSplit = true;
        } else if (ch === ".") {
          var prev = idx > 0 ? line.charAt(idx - 1) : "";
          var next = idx + 1 < line.length ? line.charAt(idx + 1) : "";
          if (!/\d/.test(prev) && (next === "" || /\s/.test(next))) {
            // Avoid splitting on "e.g." or "i.e."
            var tail = line.slice(Math.max(0, idx - 3), idx + 1).toLowerCase();
            if (tail !== "e.g." && tail !== "i.e.") {
              shouldSplit = true;
            }
          }
        }

        if (shouldSplit) {
          var piece = line.slice(start, idx + 1);
          if (piece.trim()) {
            segments.push({
              text: piece,
              isBlankLine: false,
              isNewLineStart: firstInLine
            });
            firstInLine = false;
          }
          start = idx + 1;
        }
      }

      if (start < line.length) {
        var rem = line.slice(start);
        if (rem.trim()) {
          segments.push({
            text: rem,
            isBlankLine: false,
            isNewLineStart: firstInLine
          });
        }
      }
    }

    return segments;
  }

  function distanceBetween(aStart, aEnd, bStart, bEnd) {
    if (aEnd <= bStart) return bStart - aEnd;
    if (bEnd <= aStart) return aStart - bEnd;
    return 0;
  }

  /**
   * Extract job description skills with importance weights and original order.
   * @param {string} jdText
   * @returns {{ name: string, weight: number, order: number }[]}
   */
  function extractJobSkillsWithWeights(jdText) {
    var segments = splitIntoSegments(jdText);
    var skillMap = {};
    var orderedSkills = [];
    var currentSectionWeight = 1;
    var orderCounter = 0;

    for (var i = 0; i < segments.length; i++) {
      var seg = segments[i];
      if (seg.isBlankLine) {
        continue;
      }

      var segText = seg.text;
      var matches = findSkillMatches(segText);
      var indicators = findImportanceIndicators(segText);

      // Update active section weight for standalone headers or colon-prefixed lines
      if (matches.length === 0) {
        if (indicators.length > 0) {
          currentSectionWeight = indicators[indicators.length - 1].weight;
        } else if (seg.isNewLineStart && (NEUTRAL_HEADER_PATTERN.test(segText) || /:\s*$/.test(segText))) {
          currentSectionWeight = 1;
        }
        continue;
      }

      if (seg.isNewLineStart && NEUTRAL_HEADER_PATTERN.test(segText)) {
        currentSectionWeight = 1;
      }

      // Check which indicators are inline parenthetical tags attached directly to a skill, e.g. "Docker (preferred)"
      var parentheticalBindings = {};
      var generalIndicators = [];

      for (var k = 0; k < indicators.length; k++) {
        var ind = indicators[k];
        var boundToMatchIndex = -1;

        for (var mIdx = 0; mIdx < matches.length; mIdx++) {
          var between = segText.slice(matches[mIdx].end, ind.start);
          var afterInd = segText.slice(ind.end);
          if (
            matches[mIdx].end <= ind.start &&
            /^\s*[\(\[][^\)\]]*$/.test(between) &&
            /^[^\(\[]*[\)\]]/.test(afterInd)
          ) {
            boundToMatchIndex = mIdx;
            break;
          }
        }

        if (boundToMatchIndex !== -1) {
          parentheticalBindings[boundToMatchIndex] = ind.weight;
        } else {
          generalIndicators.push(ind);
        }
      }

      for (var j = 0; j < matches.length; j++) {
        var match = matches[j];
        var assignedWeight = currentSectionWeight;

        if (typeof parentheticalBindings[j] === "number") {
          assignedWeight = parentheticalBindings[j];
        } else if (generalIndicators.length === 1) {
          assignedWeight = generalIndicators[0].weight;
        } else if (generalIndicators.length > 1) {
          // Pick closest general indicator by character proximity
          var bestDist = Infinity;
          var bestWeight = currentSectionWeight;
          for (var g = 0; g < generalIndicators.length; g++) {
            var gInd = generalIndicators[g];
            var dist = distanceBetween(match.start, match.end, gInd.start, gInd.end);
            if (dist < bestDist) {
              bestDist = dist;
              bestWeight = gInd.weight;
            }
          }
          assignedWeight = bestWeight;
        }

        if (!skillMap[match.name]) {
          skillMap[match.name] = {
            name: match.name,
            weight: assignedWeight,
            order: orderCounter++
          };
          orderedSkills.push(skillMap[match.name]);
        } else if (assignedWeight > skillMap[match.name].weight) {
          skillMap[match.name].weight = assignedWeight;
        }
      }
    }

    orderedSkills.sort(function (a, b) {
      return a.order - b.order;
    });

    return orderedSkills;
  }

  function getPriorityLabel(weight) {
    if (weight >= 3) return "High";
    if (weight === 2) return "Medium";
    return "Low";
  }

  function buildSuggestions(missingSkills) {
    if (missingSkills.length === 0) {
      return ["Your resume covers all recognized skills in the job description."];
    }

    var suggestions = [];
    for (var i = 0; i < missingSkills.length; i++) {
      var skill = missingSkills[i];
      if (skill.priority === "High") {
        suggestions.push("Prioritize learning " + skill.name + " first, as it is a required skill.");
      } else if (skill.priority === "Medium") {
        suggestions.push("Add " + skill.name + " to your learning roadmap as a preferred skill.");
      } else {
        suggestions.push("Consider learning " + skill.name + " after covering higher-priority skills.");
      }
    }

    return suggestions;
  }

  /**
   * Analyze resume text against job description text.
   * @param {string} resumeText
   * @param {string} jobDescriptionText
   * @returns {object}
   */
  function analyze(resumeText, jobDescriptionText) {
    if (typeof resumeText !== "string" || !resumeText.trim()) {
      return {
        success: false,
        error: "Please provide resume text to analyze."
      };
    }

    if (typeof jobDescriptionText !== "string" || !jobDescriptionText.trim()) {
      return {
        success: false,
        error: "Please provide job description text to analyze."
      };
    }

    var jobSkills = extractJobSkillsWithWeights(jobDescriptionText);
    if (jobSkills.length === 0) {
      return {
        success: false,
        error: "No recognized technical skills were found in the job description."
      };
    }

    var resumeSkills = extractSkills(resumeText);
    var resumeSkillSet = {};
    for (var i = 0; i < resumeSkills.length; i++) {
      resumeSkillSet[resumeSkills[i]] = true;
    }

    var matchedSkills = [];
    var missingWithOrder = [];
    var matchedWeightSum = 0;
    var totalWeightSum = 0;

    for (var j = 0; j < jobSkills.length; j++) {
      var jobSkill = jobSkills[j];
      totalWeightSum += jobSkill.weight;

      if (resumeSkillSet[jobSkill.name]) {
        matchedWeightSum += jobSkill.weight;
        matchedSkills.push({
          name: jobSkill.name,
          weight: jobSkill.weight
        });
      } else {
        missingWithOrder.push({
          name: jobSkill.name,
          weight: jobSkill.weight,
          priority: getPriorityLabel(jobSkill.weight),
          order: jobSkill.order
        });
      }
    }

    missingWithOrder.sort(function (a, b) {
      if (b.weight !== a.weight) {
        return b.weight - a.weight;
      }
      return a.order - b.order;
    });

    var missingSkills = [];
    for (var k = 0; k < missingWithOrder.length; k++) {
      missingSkills.push({
        name: missingWithOrder[k].name,
        weight: missingWithOrder[k].weight,
        priority: missingWithOrder[k].priority
      });
    }

    var matchPercentage = totalWeightSum > 0
      ? Math.round((matchedWeightSum / totalWeightSum) * 1000) / 10
      : 0;

    return {
      success: true,
      matchPercentage: matchPercentage,
      matchedSkills: matchedSkills,
      missingSkills: missingSkills,
      totalSkills: jobSkills.length,
      matchedCount: matchedSkills.length,
      missingCount: missingSkills.length,
      suggestions: buildSuggestions(missingSkills)
    };
  }

  var ResumeMatcher = {
    analyze: analyze,
    normalizeSkill: normalizeSkill,
    extractSkills: extractSkills
  };

  if (typeof window !== "undefined") {
    window.ResumeMatcher = ResumeMatcher;
  }
  if (root && root !== (typeof window !== "undefined" ? window : null)) {
    root.ResumeMatcher = ResumeMatcher;
  }
})(typeof window !== "undefined" ? window : globalThis);
