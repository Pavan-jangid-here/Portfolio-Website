/* ==========================================================================
   Real Client-Side TF-IDF + Cosine Similarity Retrieval Engine
   Powers Act V (3D Vector Embedding Galaxy) — Zero Backend Required
   ========================================================================== */

import { RAG_CORPUS } from '../data/content.js';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'and', 'or',
  'how', 'what', 'which', 'who', 'where', 'when', 'why', 'do', 'does', 'did',
  'can', 'you', 'your', 'me', 'my', 'tell', 'about', 'using', 'into', 'that',
  'this', 'they', 'them', 'it', 'as', 'have', 'has', 'had',
]);

function stem(token) {
  if (token.length <= 3) return token;
  if (token.endsWith('ing') && token.length > 5) return token.slice(0, -3);
  if (token.endsWith('ed') && token.length > 4) return token.slice(0, -2);
  if (token.endsWith('es') && token.length > 4) return token.slice(0, -2);
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) return token.slice(0, -1);
  return token;
}

function tokenize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9°²/\-\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
    .map(stem);
}

// Precompute IDF table across RAG_CORPUS once at module load
const docTokenSets = RAG_CORPUS.map((chunk) => {
  const combined = `${chunk.title} ${chunk.text} ${chunk.tags.join(' ')} ${chunk.tags.join(' ')}`;
  return tokenize(combined);
});

const df = new Map();
docTokenSets.forEach((tokens) => {
  new Set(tokens).forEach((tok) => {
    df.set(tok, (df.get(tok) || 0) + 1);
  });
});

const N = RAG_CORPUS.length;
function idf(tok) {
  return Math.log((N + 1) / ((df.get(tok) || 0) + 1)) + 1;
}

function buildVector(tokens) {
  const tf = new Map();
  tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
  const vec = new Map();
  let normSq = 0;
  tf.forEach((count, t) => {
    const w = (1 + Math.log(count)) * idf(t);
    vec.set(t, w);
    normSq += w * w;
  });
  return { vec, norm: Math.sqrt(normSq) || 1 };
}

const corpusVectors = docTokenSets.map((tokens) => buildVector(tokens));

export function retrieveTopK(query, k = 3) {
  const qTokens = tokenize(query);
  if (!qTokens.length) {
    return RAG_CORPUS.slice(0, k).map((chunk, i) => ({
      chunk,
      score: Math.max(0.15, 0.55 - i * 0.14),
    }));
  }

  const qVec = buildVector(qTokens);

  const scored = RAG_CORPUS.map((chunk, i) => {
    const dVec = corpusVectors[i];
    let dot = 0;
    qVec.vec.forEach((qw, tok) => {
      if (dVec.vec.has(tok)) {
        dot += qw * dVec.vec.get(tok);
      }
    });
    // Light substring boost for exact domain terms like "iex", "npp", "rag", "dp-3011"
    const lowerQ = query.toLowerCase();
    let boost = 0;
    chunk.tags.forEach((tag) => {
      if (lowerQ.includes(tag.toLowerCase())) boost += 0.12;
    });
    const rawCos = dot / (qVec.norm * dVec.norm);
    const score = Math.min(0.99, Math.max(0, rawCos + boost));
    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

export function synthesizeGroundedAnswer(query, matches) {
  if (!matches.length || matches[0].score < 0.08) {
    return {
      text: `No high-confidence match found in the portfolio corpus for "${query}". Try asking about boiler temperature ML (R² > 0.90), clinker prediction, IEX/MERIT/NPP Databricks pipelines, SAP PM NLP triage, DocuQuery AI Lite, or DP-3011 certification.`,
      sources: [],
      lowConfidence: true,
    };
  }
  const primary = matches[0].chunk;
  const secondary = matches[1] && matches[1].score > 0.14 ? matches[1].chunk : null;
  const summary = secondary
    ? `${primary.text} In addition, ${secondary.text.charAt(0).toLowerCase()}${secondary.text.slice(1)}`
    : primary.text;

  return {
    text: summary,
    sources: matches.filter((m) => m.score > 0.09).map((m) => ({ doc: m.chunk.doc, score: m.score })),
    lowConfidence: false,
  };
}
