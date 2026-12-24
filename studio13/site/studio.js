"use strict";
const home = !!document.getElementById('farewellStudio'),
  $ = (s) => document.getElementById(home && s==='who'?'recipient':s),
  W = 768,
  H = 1024;
let notes = [
  [
    "Maya",
    "On my first day you saved me a chair, a cinnamon roll and a whole lot of nerves. I’ve tried to do that for every new starter since.",
  ],
  [
    "James",
    "I still hear you asking “What would make this simpler?” every time I open a sketchbook.",
  ],
  [
    "Ellie",
    "Here’s to fewer Monday meetings and many more mornings by the sea.",
  ],
  [
    "Kai",
    "You turned a very rainy team trip into the best karaoke night of our lives. We still owe you an encore!",
  ],
  [
    "Nina",
    "Thank you for listening first, especially on the hard days. Your new team is lucky.",
  ],
  [
    "Sam",
    "Keep the tiny cactus. It’s survived three offices with us and I’m sure it’s ready for another adventure.",
  ],
];
let paid = home ? location.hash === '#book' : location.hash !== '#free',
  choice = [0, 0],
  page = 0,
  pages = [],
  photos = {},
  ranges = [],
  colors;
const themes = [
  ["Riviera", "#fff3d7", "#183b55", "#a33c2c"],
  ["Meadow", "#f8f3de", "#204738", "#8b3d32"],
  ["Orbit", "#172342", "#fff5dc", "#f8c885"],
  ["Postcard", "#faf0db", "#194362", "#ac382b"],
  ["Encore", "#fbcfc2", "#63232c", "#942d27"],
  ["Summit", "#f4ebd7", "#243c39", "#8f3825"],
  ["Citrus", "#fff0c7", "#144548", "#9b3a16"],
  ["Deco", "#193d39", "#fbefd2", "#ebc27d"],
  ["Regatta", "#e3f2ef", "#153a62", "#ad3d2c"],
  ["Vinyl", "#f6db91", "#382437", "#973929"],
  ["Tulips", "#f6e3ef", "#472556", "#983657"],
  ["Aurora", "#193747", "#fff9e6", "#a5ead0"],
];
const who = () => $("who").value.trim() || (home?'Sarah':'You'),
  team = () => $("team").value.trim() || "All of us";
function text(
  c,
  t,
  x,
  y,
  size,
  font = "DM",
  color = colors[2],
  max = 640,
  align = "center",
) {
  c.fillStyle = color;
  c.textAlign = align;
  c.font = size + "px " + font + ", sans-serif";
  c.fillText(t, x, y, max);
}
function lines(c, t, w, size) {
  c.font = size + "px DM, sans-serif";
  let a = [],
    s = "";
  for (const part of t.split(/(\s+)/)) {
    if (c.measureText(s + part).width > w && s) {
      a.push(s.trim());
      s = "";
    }
    for (const char of part) {
      if (char === "\n" || c.measureText(s + char).width > w) {
        a.push(s.trim());
        s = "";
      }
      if (char !== "\n") s += char;
    }
  }
  if (s.trim()) a.push(s.trim());
  return a;
}
function art(c, i) {
  if (!i) {
    c.fillStyle = "#f6ac62";
    c.beginPath();
    c.arc(460, 686, 119, 0, 7);
    c.fill();
    ["#f5bf86", "#df835e", "#b45340", "#73343a", "#412839"].forEach((cl, n) => {
      c.fillStyle = cl;
      c.beginPath();
      let y = 696 + n * 69;
      c.moveTo(0, y);
      c.bezierCurveTo(240, y - 180 + n * 62, 435, y + 176 - n * 73, W, y - 56);
      c.lineTo(W, H);
      c.lineTo(0, H);
      c.fill();
    });
    for (let i = 0; i < 3; i++) {
      let x = 220 + 46 * i,
        y = 558 - (i % 2) * 35;
      c.beginPath();
      c.moveTo(x - 16, y - 7);
      c.quadraticCurveTo(x - 5, y - 6, x, y + 3);
      c.quadraticCurveTo(x + 3, y - 7, x + 17, y - 8);
      c.lineWidth = 3;
      c.strokeStyle = "#66342b";
      c.stroke();
    }
  }
  if (i === 1) {
    for (let j = -3; j <= 3; j++) {
      c.save();
      c.translate(384, 968);
      c.rotate(j * 0.3);
      let h = 410 - Math.abs(j) * 40;
      c.strokeStyle = "#698062";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -h);
      c.stroke();
      for (let k = 1; k < 10; k++) {
        c.fillStyle = ["#426753", "#a3a86e", "#73947a", "#355642"][
          (k + j + 4) % 4
        ];
        c.beginPath();
        c.ellipse(
          k % 2 ? 20 : -20,
          (-h * k) / 10,
          15,
          49,
          k % 2 ? 0.58 : -0.58,
          0,
          7,
        );
        c.fill();
      }
      c.fillStyle = "#bb6146";
      c.beginPath();
      c.arc(0, -h, 14, 0, 7);
      c.fill();
      c.restore();
    }
  }
  if (i === 2) {
    for (let j = 0; j < 100; j++) {
      c.fillStyle = "#ffde96";
      c.beginPath();
      c.arc((j * 173) % W, 500 + ((j * j * 29) % 520), (j % 3) + 1, 0, 7);
      c.fill();
    }
    c.strokeStyle = "#f8c989";
    for (let j = 0; j < 47; j++) {
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(384, 1040, 520 - j * 5, 340 - j * 5, j * 0.017, 0, 7);
      c.stroke();
    }
    c.fillStyle = "#ffd795";
    c.beginPath();
    c.arc(384, 663, 56, 0, 7);
    c.fill();
  }
}
function photo(c, img, x, y, w, h) {
  let scale = Math.max(w / img.width, h / img.height);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.drawImage(
    img,
    x + (w - img.width * scale) / 2,
    y + (h - img.height * scale) / 2,
    img.width * scale,
    img.height * scale,
  );
  c.restore();
}
function paint(c, p, scale = 2) {
  c.setTransform(scale, 0, 0, scale, 0, 0);
  let [, bg, ink, accent] = colors;
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = accent;
  c.lineWidth = 1;
  c.strokeRect(32, 32, 704, 960);
  if (p.type === "cover") {
    jacket(c, choice[+paid]);
    return;
  }
  text(c, paid ? team() : "GroupCardMaker", 384, 92, 22, "DM", accent);
  text(c, "For " + who(), 384, 158, 45, paid ? "Book" : "Georgia");
  if (p.type === "photo") {
    photo(c, photos.group, 65, 216, 638, 625);
    text(c, "Remember us like this.", 384, 914, 49, "Pen", accent);
  }
  if (p.type === "notes") {
    let y = 231;
    for (const n of p.items) {
      for (const l of n.lines) {
        text(c, l, 85, y, 28, "DM", ink, 598, "left");
        y += 38;
      }
      text(
        c,
        "— " + n.by,
        675,
        y + 8,
        paid ? 42 : 27,
        paid ? "Pen" : "DM",
        accent,
        585,
        "right",
      );
      y += 92;
    }
  }
  if (p.type === "end") {
    text(c, "With love from", 384, 295, 49, "Pen", accent);
    p.names.forEach((s, i) =>
      text(
        c,
        s,
        i % 2 ? 534 : 234,
        400 + Math.floor(i / 2) * 80,
        38,
        "Book",
        ink,
        270,
      ),
    );
    text(c, "Until we meet again.", 384, 900, 40, "Pen", accent);
  }
  text(
    c,
    String(pages.indexOf(p) + 1).padStart(2, "0"),
    384,
    968,
    19,
    "DM",
    accent,
  );
}
function layout() {
  colors = themes[choice[+paid]];
  pages = [{ type: "cover" }];
  ranges = [];
  if (paid && photos.group) pages.push({ type: "photo" });
  let used = 0,
    items,
    c = $("page").getContext("2d");
  notes.forEach(([by, msg]) => {
    let a = lines(c, msg, 593, 28);
    while (a.length) {
      let chunk = a.splice(0, 16),
        h = chunk.length * 38 + 92;
      if (!used || used + h > 778) {
        items = [];
        pages.push({ type: "notes", items });
        used = 0;
      }
      items.push({ lines: chunk, by });
      used += h;
    }
    ranges.push(pages.length - 1);
  });
  if (paid)
    for (let i = 0; i < notes.length; i += 12)
      pages.push({
        type: "end",
        names: notes.slice(i, i + 12).map((n) => n[0]),
      });
  show(page);
}
function show(n) {
  page = Math.min(pages.length - 1, Math.max(0, n));
  const p = pages[page];
  paint($("page").getContext("2d"), p);
  $("prev").disabled = !page;
  $("next").disabled = page === pages.length - 1;
  $("number").textContent =
    { cover: "Cover", notes: "Notes", photo: "Team photo", end: "Signatures" }[
      p.type
    ] +
    "  ·  " +
    (page + 1) +
    " / " +
    pages.length;
  $("page").setAttribute(
    "aria-label",
    p.items?.map((n) => n.lines.join(" ") + " " + n.by).join("; ") ||
      p.names?.join(", ") ||
      "For " + who(),
  );
}
function returnEditor() {
  $('styles').focus({preventScroll:true});
  $('viewer').parentElement.scrollIntoView({block:'center'});
  focusPage();
}
$('design').onclick=()=>{ $('galleryTitle').focus({preventScroll:true}); $('designs').scrollIntoView({block:'start'}) };
$('back').onclick=returnEditor;
function choose(i,fromGallery=false){
  if(i<0 || i>=(home||paid?12:3))return;
  if(home && !paid && i>=3) {paid=true;history.replaceState(history.state,'','#book')}
  if(home && i<3) {choice[0]=i;if(!paid && choice[1]<3)choice[1]=i;}
  choice[+paid]=i;page=0;render();
  if(fromGallery)returnEditor();else focusPage();
}
$('styles').onchange=e=>choose(Number(e.target.value));
function render() {
  layout();
  $("premium").setAttribute("aria-pressed", paid);
  $("basic").setAttribute("aria-pressed", !paid);
  $('sender').hidden=!paid;
  $('designs').hidden=$('design').hidden=!home&&!paid;
  $('freeInfo').hidden=home||paid;
  if(home){
    $('farewellStudio').dataset.mode=paid?'book':'free';
    $('online').hidden=paid;
    $('bookNotes').hidden=!paid;
    $('farewellStudio').dispatchEvent(new CustomEvent('studiochange',{detail:{recipient:$('who').value,cover:choice[0],paid}}));
  }
  const select=$('styles');
  const total=home||paid?12:3;
  if(select.length!==total)select.replaceChildren(...themes.slice(0,total).map(([name],i)=>new Option(name+(home?(i<3?' · Free':' · Keepsake'):''),String(i))));
  select.value=String(choice[+paid]);
  for(const grid of [$('choices'),$('gallery')]){
  const full=grid.id==='gallery',count=full?(home||paid?12:0):3;
  if (grid.children.length !== count) grid.replaceChildren();
  for (let i = 0; i < count; i++) {
    let b = grid.children[i];
    if (!b) {
      b = document.createElement("button");
      let a = document.createElement("canvas");
      a.width = full?576:192;
      a.height = full?768:256;
      b.append(a, themes[i][0]);
      if(home && full){const label=document.createElement('small');label.textContent=i<3?'Free':'Keepsake';b.append(label);}
      grid.append(b);
      b.onclick = () => choose(i,full);
    }
    b.setAttribute("aria-pressed", i === choice[+paid]);
    let ctx = b.firstChild.getContext("2d");
    const scale=full?.75:.25;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    jacket(ctx, i, true);
  }
  }
  $("extras").hidden = $("actions").hidden = !paid;
  $("caption").textContent = paid
    ? "Photo book · Signature pages · No branding"
    : home ? 'Live preview · Sample notes only' : 'Unlimited cards and signers · Free online delivery';
  $("compare").textContent = paid
    ? (home?'Create an online card →':'Compare free card →')
    : "Preview a keepsake →";
  $("terms").textContent = paid
    ? "Downloads are free during testing. Suggested future price $1.99 per book."
    : home ? 'After publishing, open Manage to make a book with everyone’s real messages.' : 'This sample stays in your browser. Create an online card on the homepage to invite others.';
  $("count").textContent = notes.length + " notes";
  $("list").replaceChildren();
  notes.forEach(([name, msg], i) => {
    let el = document.createElement("article");
    el.append(name + " — " + msg, document.createElement("br"));
    for (let [label, act] of [
      [
        "Show",
        () => {
          $('review').close();show(ranges[i]);
          focusPage();
        },
      ],
      [
        "Move up",
        () => {
          [notes[i - 1], notes[i]] = [notes[i], notes[i - 1]];
          render();
          show(ranges[i - 1]);
        },
      ],
      [
        "Remove",
        () => {
          notes.splice(i, 1);
          render();
        },
      ],
    ]) {
      if (label === "Move up" && (!paid || !i)) continue;
      let b = document.createElement("button");
      b.textContent = label;
      b.onclick = act;
      el.append(b);
    }
    $("list").append(el);
  });
  $("files").replaceChildren();
  for (const k of Object.keys(photos)) {
    let b = document.createElement("button");
    b.className = "link";
    b.textContent = '×';b.className='remove '+k;
    b.setAttribute('aria-label','Remove '+k+' photo');
    b.onclick = () => {
      delete photos[k];
      page = 0;
      render();
    };
    $("files").append(b);
  }
  $("poster").disabled = $("export").disabled = !notes.length;
}
function focusPage() {
  if (matchMedia("(max-width: 859px), (max-height: 559px)").matches)
    $("viewer").scrollIntoView({ block: "nearest" });
}
function mode(on) {
  paid = on;
  page = 0;
  history.replaceState(history.state, "", paid ? "#book" : "#free");
  render();
  focusPage();
}
$("basic").onclick = () => mode(false);
$("premium").onclick = () => mode(true);
$("compare").onclick = () => mode(!paid);
$("next").onclick = () => show(page + 1);
$("prev").onclick = () => show(page - 1);
$("edit").onclick = () => $('review').showModal();
$('close').onclick=()=>$('review').close();
for (const k of ["who", "team"])
  $(k).oninput = () => {
    page = 0;
    render();
  };
$("newcard").onclick = () => {
  if (!confirm("Clear all sample notes, photos and edits in this tab?")) return;
  notes = [];
  photos = {};
  if(!home) $("who").value = "";
  $("team").value = "";
  $("note").reset();
  page = 0;
  render();
  $("who").focus();
};
$("note").onsubmit = (e) => {
  e.preventDefault();
  const [msg, name] = e.target.elements;
  if (!name.value.trim() || !msg.value.trim()) return;
  notes.push([name.value.trim(), msg.value.trim()]);
  e.target.reset();
  render();
  show(ranges.at(-1));
  focusPage();
};
for (const k of ["cover", "group"])
  $(k).onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (
        file.size > 12e6 ||
        !["image/png", "image/jpeg", "image/webp"].includes(file.type)
      )
        throw Error();
      const src = URL.createObjectURL(file);
      let img = new Image();
      img.src = src;
      try {
        await img.decode();
      } finally {
        URL.revokeObjectURL(src);
      }
      photos[k] = img;
      page = k === "cover" ? 0 : 1;
      render();
      $("status").textContent = "";
      focusPage();
    } catch {
      $("status").textContent = "Choose a JPG, PNG or WebP under 12 MB.";
    }
  };
$("export").onclick = async () => {
  if(home&&!window.jspdf){
    try{await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/ac/book-pdf.js';script.onload=resolve;script.onerror=reject;document.head.append(script)})}
    catch{$('status').textContent='PDF unavailable. Check your connection and retry.';return}
  }
  try {
    const doc = new window.jspdf.jsPDF({ unit: "pt", format: [576, 768] }),
      a = document.createElement("canvas");
    a.width = 1536;
    a.height = 2048;
    pages.forEach((p, i) => {
      if (i) doc.addPage();
      paint(a.getContext("2d"), p);
      doc.addImage(a.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, 576, 768);
    });
    doc.save("Farewell-book.pdf");
  } catch {
    $("status").textContent =
      "PDF unavailable. Try a shorter sample or another browser.";
  }
};
$("poster").onclick = () => {
  let c = document.createElement("canvas");
  c.width = 2048;
  let ctx = c.getContext("2d"),
    rows = notes.map(([name, msg]) => [name, lines(ctx, msg, 840, 34)]),
    y = [590, 590];
  const blocks = rows.map(([name, ls]) => {
    let col = y[0] <= y[1] ? 0 : 1,
      top = y[col];
    y[col] += ls.length * 48 + 140;
    return [name, ls, 120 + col * 954, top];
  });
  let h = Math.max(...y) + 100;
  if (h > 12000) {
    $("status").textContent =
      "Too many notes for a single preview poster. Download the full book instead.";
    return;
  }
  c.height = h;
  ctx.fillStyle = colors[1];
  ctx.fillRect(0, 0, 2048, h);
  ctx.strokeStyle = colors[3];
  ctx.lineWidth = 4;
  ctx.strokeRect(45, 45, 1958, h - 90);
  text(ctx, "For " + who(), 1024, 256, 136, "Book", colors[2], 1740);
  text(ctx, team(), 1024, 385, 72, "Pen", colors[3], 1700);
  for (let [by, ls, x, y] of blocks) {
    ls.forEach((l) => {
      text(ctx, l, x, y, 34, "DM", colors[2], 840, "left");
      y += 48;
    });
    text(ctx, "— " + by, x + 820, y + 12, 56, "Pen", colors[3], 810, "right");
  }
  c.toBlob((blob) => {
    if (!blob) return;
    let a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "Farewell-poster.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  });
};
if(location.pathname==='/keepsake/private/'){
  document.body.hidden=true;
  notes=[];
  window.loadPublished=(recipient,design,entries)=>{
    if(parent===window||parent.location.origin!==location.origin||!entries.length)throw Error();
    notes=entries.map(([name,message])=>[name,message]);
    $('who').maxLength=80;$('who').value=recipient;$('team').value='From all of us';
    paid=true;choice[1]=choice[0]=design;
    document.querySelector('header').remove();
    document.querySelector('.switch').style.display='none';
    $('compare').style.display='none';$('newcard').style.display='none';
    document.querySelector('footer').textContent='Private copy · Download before closing. Your original online card stays unchanged.';
    document.querySelector('h1').textContent='Your farewell book';
    document.querySelector('.intro p').textContent='Arrange your team’s messages here. Changes apply only to this book.';
    render();document.body.hidden=false;
  };
}else render();
Promise.all(
  ["Book", "Pen", "DM"].map((f) => document.fonts.load("24px " + f)),
).then(render);
