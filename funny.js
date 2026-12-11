// الحرف الكبير = أبيض، الصغير = أسود، والنقطة = مربع فاضي
const start = [
  "rnbqkbnr",
  "pppppppp",
  "........",
  "........",
  "........",
  "........",
  "PPPPPPPP",
  "RNBQKBNR"
];

// فولدر صور القطع وامتدادها: غيّرهم على حسب ملفاتك
const PIECES_DIR = "./الصور/رقعة/";
const EXT = ".png";

const symbols = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const classOf = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };

const board = document.getElementById("board");
const info  = document.getElementById("info");
let current = null;                       // المربع المختار حاليًا

// ===== حط قطعة (صورة، ولو الصورة مش موجودة يرجع للرمز) =====
function addPiece(sq, ch) {
  const type  = ch.toLowerCase();
  const color = ch === ch.toUpperCase() ? "w" : "b";

  const img = document.createElement("img");
  img.src = `${PIECES_DIR}${color}${type}${EXT}`;       // مثلًا wk.svg و bp.svg
  img.alt = classOf[type];
  img.draggable = false;
  img.onerror = () => {
    img.remove();
    sq.textContent = symbols[type] + "\uFE0E";          // \uFE0E يمنع شكل الإيموجي
    sq.classList.add(color === "w" ? "white" : "black");
  };
  sq.appendChild(img);
  sq.dataset.piece = classOf[type];                     // اسم القطعة محفوظ على المربع
}

// ===== بناء الرقعة =====
for (let r = 0; r < 8; r++) {
  for (let c = 0; c < 8; c++) {
    const sq = document.createElement("div");
    sq.className = "sq " + ((r + c) % 2 === 0 ? "light" : "dark");

    const ch = start[r][c];
    if (ch !== ".") addPiece(sq, ch);

    board.appendChild(sq);
  }
}

// ===== شيل أي اختيار =====
function clearAll() {
  document.querySelectorAll("#board .sq.selected").forEach(s => s.classList.remove("selected"));
  document.querySelectorAll("#info .piece.active").forEach(p => p.classList.remove("active"));
  current = null;
}

// ===== الضغط على مربع =====
board.addEventListener("click", (e) => {
  const sq = e.target.closest(".sq");
  if (!sq) return;

  // ضغطت على نفس القطعة تاني: اقفل القايمة وارجع الرقعة للنص
  if (sq === current) {
    clearAll();
    return;
  }

  clearAll();
  if (!sq.dataset.piece) return;          // مربع فاضي: القايمة تفضل مقفولة

  current = sq;
  sq.classList.add("selected");
  info.scrollTop = 0;                     // القايمة تبدأ من أولها كل مرة
  document.querySelector("#info ." + sq.dataset.piece).classList.add("active");
});

// ===== تقليل التعليق =====
const infoImgs = [...document.querySelectorAll("#info img")];
infoImgs.forEach(img => { img.decoding = "async"; });

// 1) بعد تحميل الصفحة، فك الصور صورة صورة وقت ما المتصفح فاضي
window.addEventListener("load", () => {
  const idle = (cb) => ("requestIdleCallback" in window) ? requestIdleCallback(cb) : setTimeout(cb, 300);
  let i = 0;
  const next = () => {
    if (i >= infoImgs.length) return;
    const img = infoImgs[i++];
    (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => idle(next));
  };
  idle(next);
});

// 2) لما الماوس يعدّي على قطعة، جهّز صورها قبل الضغط
const warmed = new Set();
board.addEventListener("pointerover", (e) => {
  const sq = e.target.closest(".sq");
  if (!sq || !sq.dataset.piece || warmed.has(sq.dataset.piece)) return;
  warmed.add(sq.dataset.piece);
  document.querySelectorAll(`#info .${sq.dataset.piece} img`)
          .forEach(img => img.decode && img.decode().catch(() => {}));
});