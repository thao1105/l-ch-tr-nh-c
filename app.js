// ===== DỮ LIỆU CƠ BẢN =====
const periods = [
  { id:1, start:"07:00", end:"07:50" },
  { id:2, start:"07:55", end:"08:45" },
  { id:3, start:"08:50", end:"09:40" },
  { id:4, start:"09:45", end:"10:35" },
  { id:5, start:"10:40", end:"11:30" },
  { id:6, start:"13:00", end:"13:50" },
  { id:7, start:"13:55", end:"14:45" },
  { id:8, start:"14:50", end:"15:40" },
  { id:9, start:"15:45", end:"16:35" },
  { id:10, start:"16:40", end:"17:30" },
  { id:11, start:"17:35", end:"18:25" },
  { id:12, start:"18:30", end:"19:20" },
];

const weeks = [
  { no:1,  start:"2025-08-11" }, { no:2,  start:"2025-08-18" },
  { no:3,  start:"2025-08-25" }, { no:4,  start:"2025-09-01" },
  { no:5,  start:"2025-09-08" }, { no:6,  start:"2025-09-15" },
  { no:7,  start:"2025-09-22" }, { no:8,  start:"2025-09-29" },
  { no:9,  start:"2025-10-06" }, { no:10, start:"2025-10-13" },
  { no:11, start:"2025-10-20" }, { no:12, start:"2025-10-27" },
  { no:13, start:"2025-11-03" }, { no:14, start:"2025-11-10" },
  { no:15, start:"2025-11-17" }, { no:16, start:"2025-11-24" },
  { no:17, start:"2025-12-01" }, { no:18, start:"2025-12-08" },
  { no:19, start:"2025-12-15" }, { no:20, start:"2025-12-22" },
  { no:21, start:"2025-12-29" }, { no:22, start:"2026-01-05" },
  { no:23, start:"2026-01-12" }, { no:24, start:"2026-01-19" },
  { no:25, start:"2026-01-26" }, { no:26, start:"2026-02-02" },
  { no:27, start:"2026-02-09" }, { no:28, start:"2026-02-16" },
  { no:29, start:"2026-02-23" },
];

const events = [
  { name:"Lịch sử Đảng Cộng sản Việt Nam", teacher:"ThS. Nguyễn Thị Hiên", room:"Hội trường tầng 4, số 20 Lê Lợi",
    day:1, periods:[1,4], weeksApply:[{from:6,to:10},{from:12,to:14}], color:"#5b8cfe" },
  { name:"Lập trình nhúng", teacher:"TS. Hà Xuân Vinh", room:"R. IV.1 - cơ sở 2",
    day:2, periods:[6,9], weeksApply:[{from:5,to:10},{from:12,to:17}], color:"#80c7c3" },
  { name:"Thị giác máy tính", teacher:"TS. Hoàng Hữu Trung", room:"R. IV.1 - cơ sở 2",
    day:3, periods:[6,9], weeksApply:[{from:5,to:10},{from:12,to:17}], color:"#81c9d4"},
  { name:"Học tiếng anh B1",
    day:3, periods:[11,12], weeksApply:[{from:5,to:10},{from:12,to:17}], color:"#81c9d4"},
  { name:"Lập và quản lý dự án", teacher:"PGS.TS. Nguyễn Quang Lịch", room:"P.2.12 - cơ sở 1",
    day:4, periods:[1,3], weeksApply:[{from:5,to:10},{from:12,to:20}], color:"#52a2ca "},
  { name:"Khởi nghiệp", teacher:"TS. Hoàng Kim Toàn", room:"KN1 - Không gian khởi nghiệp -  số 20 Lê Lợi",
    day:5, periods:[6,9], weeksApply:[{from:6,to:10},{from:12,to:18}], color:"#00a0b7" },
  { name:"Thực tập Bdata",
    day:1, periods:[6,11], weeksApply:[{from:5,to:17},{from:12,to:14}], color:"#94c7e7ff"},
  { name:"Thực tập Bdata",
    day:5, periods:[2,5], weeksApply:[{from:5,to:10},{from:12,to:20}], color:"#94c7e7ff" },
  { name:"Học tiếng anh B1",
    day:6, periods:[11,12], weeksApply:[{from:5,to:10},{from:12,to:17}], color:"#c0dde2ff"},
  { name:"Học tiếng anh B1",
    day:7, periods:[3,4], weeksApply:[{from:5,to:10},{from:12,to:17}], color:"#70b9e2"},
    

];

const dayNames = ["Thứ 2","Thứ 3","Thứ 4","Thứ 5","Thứ 6","Thứ 7","CN"];

// ===== THAM CHIẾU DOM =====
const calendar = document.getElementById("calendar");
const weekSel  = document.getElementById("weekSel");
const weekInfo = document.getElementById("weekInfo");
let colLayers = []; // 7 layer cột để neo event

// ===== HÀM DÙNG CHUNG =====
const fmtDate = d => new Date(d).toLocaleDateString("vi-VN",{day:"2-digit",month:"2-digit",year:"numeric"});
const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const inRanges = (ranges, no) => ranges.some(r => no>=r.from && no<=r.to);
function nearestWeek(){
  const today=new Date(); let best=weeks[0].no, min=Infinity;
  weeks.forEach(w=>{ const diff=Math.abs(new Date(w.start)-today); if(diff<min){min=diff;best=w.no;} });
  return best;
}

// ===== DỰNG LƯỚI THỜI GIAN =====
function renderGrid(){
  calendar.innerHTML = "";

  // Cố định chiều cao các hàng (1 header + N tiết)
  const headerH = getComputedStyle(document.documentElement)
    .getPropertyValue('--head-h') || '56px';
  calendar.style.gridTemplateRows = `${headerH} repeat(${periods.length}, var(--row-h))`;

  // Hàng tiêu đề (cột 1..8)
  const h = document.createElement("div");
  h.className = "cell header";
  h.textContent = "Tiết / Giờ";
  h.style.gridRow = "1";
  h.style.gridColumn = "1";
  calendar.appendChild(h);

  dayNames.forEach((d, j) => {
    const c = document.createElement("div");
    c.className = "cell header";
    c.textContent = d;
    c.style.gridRow = "1";
    c.style.gridColumn = String(j + 2);
    calendar.appendChild(c);
  });

  // Các hàng theo tiết
  periods.forEach((p, i) => {
    const rowIndex = i + 2; // row 1 là header

    // Cột thời gian (luôn ở cột 1) — CHÚ Ý: tách id và giờ thành 2 dòng
    const t = document.createElement("div");
    t.className = "cell time";
    t.style.gridRow = String(rowIndex);
    t.style.gridColumn = "1";
    t.innerHTML = `
      <div class="p-no">Tiết ${p.id}</div>
      <div class="p-time">${p.start} – ${p.end}</div>
    `;
    calendar.appendChild(t);

    // 7 ô ngày (cột 2..8)
    for (let j = 0; j < 7; j++) {
      const c = document.createElement("div");
      c.className = "cell";
      c.dataset.day = j + 1;
      c.dataset.period = p.id;
      c.style.gridRow = String(rowIndex);
      c.style.gridColumn = String(j + 2);
      calendar.appendChild(c);
    }
  });
}


// ===== LAYER CỘT (NEO EVENT) =====
function buildColumnLayers(){
  colLayers.forEach(el=>el.remove()); colLayers=[];
  for(let d=1; d<=7; d++){
    const layer=document.createElement("div");
    layer.className = "col-layer";          // cần CSS: .col-layer{position:relative;}
    layer.style.gridColumn = (d+1);
    layer.style.gridRow = `2 / span ${periods.length}`;
    calendar.appendChild(layer);
    colLayers.push(layer);
  }
}

// ===== LEGEND =====
function renderLegend(){
  const leg=document.getElementById("legend"); leg.innerHTML="";
  events.forEach(ev=>{
    const b=document.createElement("div"); b.className="badge";
    b.innerHTML=`<span class="dot" style="background:${ev.color}"></span><span>${ev.name}</span>`;
    leg.appendChild(b);
  });
}

// ===== VẼ SỰ KIỆN =====
function placeEvent(ev, weekNo){
  if(!inRanges(ev.weeksApply, weekNo)) return;
  const anyTimeCell=document.querySelector(".cell.time");
  const unitH=anyTimeCell?.getBoundingClientRect().height || 52;
  const top=(ev.periods[0]-1)*unitH + 6;
  const height=(ev.periods[1]-ev.periods[0]+1)*unitH - 12;

  const el=document.createElement("div");
  el.className="event";
  el.style.position="absolute";
  el.style.background=ev.color;
  el.style.top=`${top}px`; el.style.left="6px"; el.style.right="6px"; el.style.height=`${height}px`;
  el.innerHTML=`
    <div class="name">${ev.name}</div>
    <div class="meta">${ev.room?ev.room+' • ':''}${periods[ev.periods[0]-1].start} – ${periods[ev.periods[1]-1].end}</div>
    <div class="meta">${ev.teacher||""}</div>
  `;
  const layer=colLayers[ev.day-1]; if(layer) layer.appendChild(el);
}
function renderEvents(weekNo){
  document.querySelectorAll(".event").forEach(e=>e.remove());
  events.forEach(ev=>placeEvent(ev, weekNo));
}

// ===== SELECT TUẦN =====
function initWeekSelect(){ weekSel.innerHTML = weeks.map(w=>`<option value="${w.no}">Tuần ${w.no}</option>`).join(""); }
function updateWeekInfo(no){
  const w=weeks.find(x=>x.no==no); if(!w){ weekInfo.textContent="Không có dữ liệu tuần"; return; }
  const s=new Date(w.start), e=addDays(s,6); weekInfo.textContent=`Bắt đầu: ${fmtDate(s)}  •  Kết thúc: ${fmtDate(e)}`;
}

// ===== KHỞI TẠO =====
renderGrid();
buildColumnLayers();
renderLegend();
initWeekSelect();

const init = nearestWeek();
weekSel.value = init;
updateWeekInfo(init);
renderEvents(+init);

// ===== SỰ KIỆN TƯƠNG TÁC =====
weekSel.addEventListener("change", e=>{
  const no=+e.target.value; updateWeekInfo(no); renderEvents(no);
});
document.getElementById("todayBtn").addEventListener("click", ()=>{
  const cur=nearestWeek(); weekSel.value=cur; updateWeekInfo(cur); renderEvents(cur);
});
window.addEventListener("resize", ()=>{ buildColumnLayers(); renderEvents(+weekSel.value); });
window.addEventListener("load",   ()=>{ buildColumnLayers(); renderEvents(+weekSel.value); });
