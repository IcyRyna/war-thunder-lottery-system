const INVISIBLE = /[\u0000-\u001f\u007f-\u200f\u202a-\u202e\u2060\ufeff]/g;
const ALLOWED = /^[\p{L}\p{N}_ -]+$/u;

// This is deliberately conservative: player-facing labels are not a place for
// political campaigning, public-figure impersonation, hate speech, or abuse.
const BLOCKED_TERMS = [
  "习近平", "毛泽东", "邓小平", "江泽民", "胡锦涛", "李克强", "特朗普", "trump", "拜登", "biden", "普京", "putin", "泽连斯基",
  "共产党", "国民党", "习近平新时代", "六四", "天安门", "台独", "港独", "法轮功", "纳粹", "希特勒",
  "傻逼", "傻b", "妈的", "操你", "去死", "垃圾人", "nigger", "fucker", "fuck", "shit"
];

function folded(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(INVISIBLE, "")
    .replace(/[\s_.\-]+/g, "")
    .toLowerCase();
}

export function sanitizeUsername(value) {
  const display = String(value ?? "").normalize("NFKC").replace(INVISIBLE, "").trim().replace(/\s+/g, " ");
  if (display.length < 2 || display.length > 18 || !ALLOWED.test(display)) {
    throw Object.assign(new Error("Invalid username"), { statusCode: 400 });
  }
  const compact = folded(display);
  if (BLOCKED_TERMS.some((term) => compact.includes(folded(term)))) {
    throw Object.assign(new Error("Invalid username"), { statusCode: 400 });
  }
  return display;
}

export const sanitizeNickname = sanitizeUsername;
