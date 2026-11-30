let DB, activeFilter="all", searchTerm="", sortMode="default", currentCourse=null, hls=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const courseImage=c=>c.image||"";
function categoryMatch(c,f){if(f==="all")return true;let t=(c.title+" "+c.card_text).toLowerCase();return f==="bank"?/bank|sbi|ibps|po clerk/.test(t):t.includes(f)}
function visibleCourses(){let a=DB.courses.filter(c=>categoryMatch(c,activeFilter));if(searchTerm)a=a.filter(c=>(c.title+" "+c.card_text).toLowerCase().includes(searchTerm));if(sortMode==="az")a.sort((x,y)=>x.title.localeCompare(y.title));return a}
function imageMarkup(src,title,cls=""){return src?`<img class="${cls}" src="${esc(src)}" alt="${esc(title)}" loading="lazy" onerror="this.style.display='none'">`:`<div class="no-image ${cls}">TS</div>`}
function render(){
 const list=visibleCourses();$("courseCount").textContent=`${list.length} courses`;
 $("courseGrid").innerHTML=list.map(c=>`<article class="course-card" data-slug="${esc(c.slug)}">${imageMarkup(courseImage(c),c.title)}<div class="course-info"><h3>${esc(c.title)}</h3><p>${esc(c.card_text||c.source||"KGS course")}</p><div class="card-foot"><span>VIEW DETAILS</span><span>↗</span></div></div></article>`).join("");
 $("emptyState").classList.toggle("hidden",list.length>0);
 document.querySelectorAll(".course-card").forEach(el=>el.addEventListener("click",()=>openCourse(el.dataset.slug)));
}
function renderFeatured(){
 const c=DB.featured_course;
 $("featuredCard").innerHTML=`${imageMarkup(c.image,c.title)}<div><span class="tag">BIOLOGY · HINDI</span><h3>${esc(c.title)}</h3><p>${esc(c.teacher)} · ${c.video_count} videos listed · ${c.notes_count} notes listed</p><p>Course detail snapshot · registration shown closed</p><div class="detail-link">OPEN COURSE CONTENT →</div></div>`;
 $("featuredCard").onclick=()=>openCourse(c.slug);
}
function openCourse(slug){
 currentCourse=slug===DB.featured_course.slug?DB.featured_course:DB.courses.find(c=>c.slug===slug);
 if(!currentCourse)return;
 const f=currentCourse===DB.featured_course;
 $("modalContent").innerHTML=f?biologyDetail(currentCourse):genericDetail(currentCourse);
 $("courseModal").classList.remove("hidden");
 if(f)showTab("overview");
}
function biologyDetail(c){return `<img class="detail-cover" src="${esc(c.image)}" alt=""><div class="detail-title">${esc(c.title)}</div><div class="meta-line">${esc(c.teacher)} · ${esc(c.language)} · ${esc(c.course_type)}<br>Batch duration: ${esc(c.batch_duration)} · Validity: ${esc(c.validity)}<br>Snapshot price: ${esc(c.price_snapshot)} (old price ${esc(c.old_price_snapshot)}) · Registration: ${esc(c.registration_status)}</div><div class="notice">यह जानकारी आपके दिए गए KGS HTML snapshot से है, live price/availability नहीं। इस snapshot में 38 video और 15 notes की गिनती है। सभी lessons के playback/PDF links उपलब्ध नहीं हैं।</div><div class="detail-tabs"><button class="active" data-tab="overview">Overview</button><button data-tab="videos">Videos (38)</button><button data-tab="notes">Notes (15)</button></div><div id="tabContent"></div><a class="official-link" href="https://www.kgs.live/khan-sir-courses/courses/biology-foundation-by-khan-sir-2026" target="_blank" rel="noopener">Open KGS course page ↗</a>`}
function genericDetail(c){return `<img class="detail-cover" src="${esc(courseImage(c))}" alt=""><div class="detail-title">${esc(c.title)}</div><div class="meta-line">${esc(c.card_text||"KGS course catalogue entry")}</div><div class="notice">इस course के लिए अभी केवल catalogue/listing metadata उपलब्ध है। इस snapshot में lesson list, video playback URL या PDF links नहीं मिले।</div><a class="official-link" href="https://www.kgs.live/courses" target="_blank" rel="noopener">Visit KGS courses ↗</a>`}
function showTab(tab){
 document.querySelectorAll(".detail-tabs button").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
 const c=DB.featured_course, host=$("tabContent");if(!host)return;
 if(tab==="overview"){host.innerHTML=`<div class="content-row"><span class="play">✦</span><div><b>${esc(c.classroom)}</b><small>Classroom · ${c.video_count} videos · ${c.notes_count} notes</small></div></div><p class="meta-line">Teacher: ${esc(c.teacher)}. Course language: ${esc(c.language)}. Course duration: ${esc(c.batch_duration)}.</p>`;return}
 if(tab==="videos"){
 const v=c.demo_video;
 host.innerHTML=`<div class="content-row"><span class="play">▶</span><div><b>${esc(v.title)}</b><small>Demo lecture · KGS source snapshot</small></div><button id="playDemo">Play demo</button></div><div class="player-wrap hidden" id="playerWrap"><video id="videoPlayer" controls playsinline preload="metadata"></video></div><div class="notice">बाकी ${c.video_count-1} recorded lessons की titles/counts का संकेत snapshot में है, लेकिन उनके playback URLs इस file में नहीं हैं। हम उन्हें अनुमान से नहीं जोड़ेंगे।</div>`;
 $("playDemo").onclick=()=>playDemo(v.url);
 return;
 }
 const names=c.notes||[];
 host.innerHTML=names.map(n=>`<div class="content-row"><span class="play">PDF</span><div><b>${esc(n)}</b><small>Note title visible in snapshot · PDF link unavailable</small></div><button disabled title="PDF link is not present">Unavailable</button></div>`).join("")+`<div class="notice">Snapshot में कुल ${c.notes_count} notes हैं, लेकिन PDF download URLs नहीं दिए गए।</div>`;
}
function playDemo(url){
 const wrap=$("playerWrap"),video=$("videoPlayer");wrap.classList.remove("hidden");
 if(video.canPlayType("application/vnd.apple.mpegurl")){video.src=url;video.play().catch(()=>{});}
 else if(window.Hls&&Hls.isSupported()){if(hls)hls.destroy();hls=new Hls();hls.loadSource(url);hls.attachMedia(video);hls.on(Hls.Events.MANIFEST_PARSED,()=>video.play().catch(()=>{}));}
 else{video.outerHTML=`<p class="notice">इस browser में HLS playback support उपलब्ध नहीं है। Android Chrome में फिर कोशिश करें।</p>`;}
}
$("closeModal").onclick=()=>{ $("courseModal").classList.add("hidden"); if(hls){hls.destroy();hls=null;} const v=$("videoPlayer");if(v){v.pause();v.removeAttribute("src");v.load();}};
$("courseModal").addEventListener("click",e=>{if(e.target===$("courseModal"))$("closeModal").click()});
$("modalContent").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)showTab(b.dataset.tab)});
$("chips").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x===b));render()});
$("searchToggle").onclick=()=>{$("searchWrap").classList.toggle("show");$("searchInput").focus()};
$("searchInput").oninput=e=>{searchTerm=e.target.value.toLowerCase().trim();render()};
$("sortSelect").onchange=e=>{sortMode=e.target.value;render()};
$("exploreBtn").onclick=()=>document.querySelector(".list-head").scrollIntoView({behavior:"smooth"});
$("homeBtn").onclick=()=>window.scrollTo({top:0,behavior:"smooth"});
$("backTop").onclick=()=>window.scrollTo({top:0,behavior:"smooth"});
fetch("/data/kgs-catalogue.json").then(r=>r.json()).then(db=>{DB=db;renderFeatured();render();$("sourceNote").textContent=`${db.catalogue_count} catalogue entries compiled from the KGS snapshots you supplied. ${db.disclaimer}`;}).catch(()=>{$("courseGrid").innerHTML="<p>Course data could not be loaded. Please refresh.</p>";});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
