(function (root) {
  "use strict";

  root.CareerMatch = root.CareerMatch || {};

  var PDFJS_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
  var PDFJS_WORKER_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  var MAMMOTH_URL = "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js";

  var loadedScripts = {};

  function loadExternalScript(src) {
    if (loadedScripts[src]) {
      return loadedScripts[src];
    }
    loadedScripts[src] = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = function () {
        resolve();
      };
      script.onerror = function () {
        delete loadedScripts[src];
        reject(new Error("Failed to load parser library from CDN. Please check your internet connection or paste text directly."));
      };
      document.head.appendChild(script);
    });
    return loadedScripts[src];
  }

  function detectFileType(file) {
    var name = (file && file.name ? file.name : "").toLowerCase();
    var type = (file && file.type ? file.type : "").toLowerCase();

    if (name.endsWith(".pdf") || type === "application/pdf") {
      return "pdf";
    }
    if (
      name.endsWith(".docx") ||
      type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      return "docx";
    }
    if (name.endsWith(".txt") || type === "text/plain") {
      return "txt";
    }
    return null;
  }

  function cleanExtractedText(rawText) {
    return String(rawText || "")
      .replace(/\r\n/g, "\n")
      .replace(/\u0000/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  async function extractTxt(file) {
    return cleanExtractedText(await file.text());
  }

  async function extractPdf(file) {
    if (!root.pdfjsLib) {
      await loadExternalScript(PDFJS_URL);
    }
    if (!root.pdfjsLib) {
      throw new Error("PDF parser failed to initialize.");
    }
    root.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;

    var buffer = await file.arrayBuffer();
    var pdf = await root.pdfjsLib.getDocument({ data: buffer }).promise;
    var pagesText = [];

    for (var pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      var page = await pdf.getPage(pageNum);
      var content = await page.getTextContent();
      var lines = [];
      var lastY = null;
      var currentLine = [];

      content.items.forEach(function (item) {
        if (!item || typeof item.str !== "string") return;
        var y = item.transform ? Math.round(item.transform[5]) : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.length > 0) {
            lines.push(currentLine.join(" "));
            currentLine = [];
          }
        }
        if (item.str.trim()) {
          currentLine.push(item.str);
        }
        if (y !== null) {
          lastY = y;
        }
      });

      if (currentLine.length > 0) {
        lines.push(currentLine.join(" "));
      }
      pagesText.push(lines.join("\n"));
    }

    return cleanExtractedText(pagesText.join("\n\n"));
  }

  async function extractDocx(file) {
    if (!root.mammoth) {
      await loadExternalScript(MAMMOTH_URL);
    }
    if (!root.mammoth || typeof root.mammoth.extractRawText !== "function") {
      throw new Error("DOCX parser failed to initialize.");
    }

    var buffer = await file.arrayBuffer();
    var result = await root.mammoth.extractRawText({ arrayBuffer: buffer });
    return cleanExtractedText(result && result.value ? result.value : "");
  }

  var ResumeExtractor = {
    detectFileType: detectFileType,

    extractFromFile: async function (file) {
      if (!file) {
        throw new Error("No file selected.");
      }

      var maxBytes =
        (root.CareerMatch.Config && root.CareerMatch.Config.MAX_FILE_SIZE_BYTES) ||
        5 * 1024 * 1024;
      if (file.size > maxBytes) {
        throw new Error("File is too large. Maximum supported size is 5 MB.");
      }

      var fileType = detectFileType(file);
      if (!fileType) {
        throw new Error("Unsupported file format. Please upload a PDF, DOCX, or TXT resume.");
      }

      var text = "";
      if (fileType === "txt") {
        text = await extractTxt(file);
      } else if (fileType === "pdf") {
        text = await extractPdf(file);
      } else if (fileType === "docx") {
        text = await extractDocx(file);
      }

      if (!text) {
        throw new Error(
          "No readable text could be extracted from this file. If it is a scanned image PDF, please paste your resume text directly."
        );
      }

      return {
        text: text,
        fileType: fileType,
        fileName: file.name,
        fileSize: file.size
      };
    }
  };

  root.CareerMatch.ResumeExtractor = ResumeExtractor;
})(window);
