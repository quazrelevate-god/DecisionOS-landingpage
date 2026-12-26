/* The close after the story: every company evolves. Five figures in the old march, from knuckles to upright,
   each carrying the tool a company runs on at that stage, from a notebook to DecisionOS.
   The figures come from "evolution steps" (freesvg.org, public domain), shown as flat silver and gold silhouettes.
   Pick where your company is today and the line under the march speaks to that stage. */
(function () {
  var root = document.getElementById("evo"); if (!root) return;

  // where each of the five figures sits in assets/evolution-steps.svg (its own units): x, y, width, height
  var BOX = [[0, 102.27, 49.79, 57.47], [58.56, 48.42, 43.55, 114.19], [112.75, 26.16, 62.42, 140.32], [180.08, 19.82, 45.96, 144.84], [236.2, 0, 64.2, 165.23]];
  var STAGES = [
    { name: "Notebook", line: "It lives in a notebook, and in your head.", from: "a notebook" },
    { name: "Group chats", line: "Fast, loud, and lost by tomorrow.", from: "group chats" },
    { name: "Spreadsheets", line: "Neat, until three versions disagree.", from: "spreadsheets" },
    { name: "ERP", line: "It records what happened. Not why.", from: "your ERP" },
    { name: "DecisionOS", line: "It runs your way, even when you're away.", from: null },
  ];
  // the tool each one carries, as a small line drawing (24 x 24)
  var ICONS = [
    '<rect x="6" y="3" width="13" height="18" rx="1.5"/><path d="M4 7h4M4 12h4M4 17h4M11 8h5M11 12h5"/>',
    '<path d="M3 5h11a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 14 14H8l-3.5 3v-3H3A1.5 1.5 0 0 1 1.5 12.5v-6A1.5 1.5 0 0 1 3 5z"/><path d="M17.5 9H21a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 21 18h-1v3l-3.5-3H12"/>',
    '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9.3h18M3 14.6h18M9 4v16M15 4v16"/>',
    '<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M3.5 7.3L12 12l8.5-4.7M12 12v9.5"/>',
    "",
  ];

  // one figure = the whole drawing used as a mask, sized and shifted so only that figure shows, in a flat brand colour
  function figure(i) {
    var f = document.createElement("i"), B = BOX[i]; f.className = "evo-fig"; f.setAttribute("aria-hidden", "true");
    f.style.cssText = "--x:" + B[0] + ";--y:" + B[1] + ";--w:" + B[2] + ";--h:" + B[3];
    return f;
  }

  var row = root.querySelector(".evo-row"), say = root.querySelector(".evo-say"), btns = [];
  BOX.forEach(function (B, i) {
    var b = document.createElement("button"); b.type = "button"; b.className = "evo-st" + (i === 4 ? " gold" : "");
    b.style.setProperty("--i", i); b.setAttribute("aria-pressed", "false");
    var ic = document.createElement("span"); ic.className = "evo-ic"; ic.setAttribute("aria-hidden", "true");
    ic.innerHTML = ICONS[i] ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ICONS[i] + "</svg>" : '<i class="evo-mark"></i>';
    var nm = document.createElement("span"); nm.className = "evo-name"; nm.textContent = STAGES[i].name;
    var ln = document.createElement("span"); ln.className = "evo-line"; ln.textContent = STAGES[i].line;
    b.appendChild(ic); var st = document.createElement("span"); st.className = "evo-stand"; st.appendChild(figure(i)); b.appendChild(st); b.appendChild(nm); b.appendChild(ln);
    b.addEventListener("click", function () { pick(i); });
    row.appendChild(b); btns.push(b);
  });

  function pick(i) {
    btns.forEach(function (b, j) { b.classList.toggle("on", j === i); b.setAttribute("aria-pressed", j === i); });
    root.classList.add("picked");
    say.textContent = STAGES[i].from ? "From " + STAGES[i].from + " to DecisionOS, in one conversation." : "You're ready. Start with your company, or try a sample one first.";
  }

  // the march walks in when it comes into view
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { root.classList.add("in"); io.disconnect(); } }); }, { threshold: 0.3 });
    io.observe(root);
  } else root.classList.add("in");
})();
