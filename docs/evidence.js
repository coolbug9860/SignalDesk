var Evidence = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/services/evidence.ts
  var evidence_exports = {};
  __export(evidence_exports, {
    EvidenceError: () => EvidenceError,
    resolveEvidence: () => resolveEvidence,
    usableSource: () => usableSource
  });
  var EvidenceError = class extends Error {
    constructor() {
      super(...arguments);
      this.name = "EvidenceError";
    }
  };
  function usableSource(s, now = Date.now()) {
    if (!s.title?.trim() || !s.source?.trim() || !Number.isFinite(s.timestamp) || s.timestamp <= 0 || s.timestamp > now) return false;
    try {
      const url = new URL(s.url);
      return ["http:", "https:"].includes(url.protocol) && !/(^|\.)example\.(com|org|net)$/i.test(url.hostname);
    } catch {
      return false;
    }
  }
  function resolveEvidence(items, sources) {
    const index = new Map(sources.map((s) => [s.evidenceId, s]));
    const verified = items.flatMap((value) => {
      if (!value || typeof value !== "object") return [];
      const item = value;
      const source = typeof item.evidenceId === "string" && index.get(item.evidenceId);
      if (!source || !usableSource(source) || typeof item.reportTitle !== "string" || !item.reportTitle.trim() || typeof item.marketKeyword !== "string" || !item.marketKeyword.trim()) return [];
      return [{ item, evidence: {
        sourceArticleTitle: source.title,
        sourceArticleUrl: source.url,
        sourceArticleTimestamp: source.timestamp,
        sourceName: source.source
      } }];
    });
    if (items.length && !verified.length) {
      throw new EvidenceError("No recommendation could be matched to a dated source in this run.");
    }
    return verified;
  }
  return __toCommonJS(evidence_exports);
})();
