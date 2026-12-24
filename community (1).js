/* Cộng đồng chia sẻ + quản trị */
TABS.splice(5,0,["community","👥","Cộng đồng"]);
var cq="",cfav=false;
var st=document.createElement("style");st.textContent="@media(max-width:760px){nav button{font-size:10px;padding:6px 1px;min-width:0}}";document.head.appendChild(st);
var baseRender=render;
render=function(){baseRender();if(tab==="community")drawCom()};
async function drawCom(){
 $("view").innerHTML='<h2>Cộng đồng</h2><div class="card"><h3>Chia sẻ cấu hình của cây đang chọn</h3><p><input id="ca" maxlength="30" placeholder="Tên hiển thị của bạn"></p><p><textarea id="cn" maxlength="300" placeholder="Điều kiện chăm sóc, kinh nghiệm"></textarea></p><button class="btn" onclick="share()">Chia sẻ</button></div><div class="row card"><input class="grow" placeholder="Tìm theo tên, loại cây, khí hậu" value="'+esc(cq)+'" onchange="cq=this.value;list()"><label><input type="checkbox" style="width:auto" '+(cfav?"checked":"")+' onchange="cfav=this.checked;list()"> Đã lưu</label></div><div id="cl">Đang tải...</div>';
 list();
}
async function list(){
 var a=await Promise.all([sb.from("configs").select("*").order("created_at",{ascending:false}).limit(100),sb.from("reviews").select("*"),sb.from("favorites").select("config_id"),sb.rpc("is_admin"),sb.from("reports").select("*")]);
 if(!$("cl"))return;
 if(a[0].error){$("cl").textContent="Chưa tải được: "+a[0].error.message;return}
 var adm=a[3].data===true,rv=a[1].data||[],fv=(a[2].data||[]).map(function(x){return x.config_id}),rp=a[4].data||[],q=cq.toLowerCase();
 var rows=a[0].data.filter(function(c){return(!cfav||fv.indexOf(c.id)>-1)&&[c.name,c.type,c.climate,c.env,c.author].join(" ").toLowerCase().indexOf(q)>-1});
 $("cl").innerHTML=rows.map(function(c){
  var r=rv.filter(function(x){return x.config_id===c.id}),avg=r.length?(r.reduce(function(s,x){return s+x.stars},0)/r.length).toFixed(1):"–",bad=rp.filter(function(x){return x.config_id===c.id}),id="'"+c.id+"'";
  function b(f,t){return '<button class="btn alt" onclick="'+f+'">'+t+'</button>'}
  return '<div class="card"><h3>'+esc(c.name)+(c.hidden?' <span class="chip bad">Đã ẩn</span>':'')+'</h3><div class="mut">'+esc([c.type,c.env,c.climate,"bởi "+c.author].filter(Boolean).join(" · "))+'</div><p>💧 Ngưỡng '+c.th+'% · '+c.ml+' ml · tối đa '+c.n+' lần/'+esc(c.per)+' · ⭐ '+avg+' ('+r.length+')</p><p>'+esc(c.note)+'</p>'
  +r.filter(function(x){return x.comment}).map(function(x){return '<div class="ev">'+"★".repeat(x.stars)+' '+esc(x.comment)+'</div>'}).join("")
  +'<div class="row">'+b("applyCfg("+id+")","Áp dụng")+b("fav("+id+","+(fv.indexOf(c.id)>-1)+")",fv.indexOf(c.id)>-1?"♥ Bỏ lưu":"♡ Lưu")+b("review("+id+")","Đánh giá")+b("report("+id+")","Báo cáo")
  +(adm?b("hide("+id+","+!c.hidden+")",c.hidden?"Hiện lại":"Ẩn")+b("rm("+id+")","Xóa"):"")+'</div>'
  +(adm&&bad.length?'<div class="toast">🚩 '+bad.length+' báo cáo: '+esc(bad.map(function(x){return x.reason}).join("; "))+'</div>':'')+'</div>'
 }).join("")||'<p class="mut">Chưa có cấu hình nào.</p>';
}
async function done(p){var r=await p;if(r.error)alert(r.error.message);list()}
async function share(){
 var p=P[cur],au=$("ca").value.trim();if(!au){alert("Nhập tên hiển thị");return}
 done(sb.from("configs").insert({author:au,name:p.name,type:LIB[p.type].t,env:p.env,climate:p.climate,th:p.th,ml:p.ml,n:p.n,per:p.per,note:$("cn").value.trim()}));
}
function fav(id,on){done(on?sb.from("favorites").delete().eq("config_id",id):sb.from("favorites").insert({config_id:id}))}
function review(id){var s=+prompt("Số sao (1–5)");if(!(s>=1&&s<=5))return;done(sb.from("reviews").upsert({config_id:id,user_id:user.id,stars:Math.round(s),comment:(prompt("Bình luận")||"").slice(0,300)}))}
function report(id){var t=prompt("Lý do báo cáo");if(t)done(sb.from("reports").insert({config_id:id,reason:t.slice(0,300)}))}
function hide(id,h){done(sb.from("configs").update({hidden:h}).eq("id",id))}
function rm(id){if(confirm("Xóa cấu hình này?"))done(sb.from("configs").delete().eq("id",id))}
async function applyCfg(id){
 var r=await sb.from("configs").select("th,ml,n,per").eq("id",id).single();
 if(r.error||!confirm("Áp dụng cho "+P[cur].name+"?"))return;
 var u=await sb.from("plants").update(r.data).eq("id",P[cur].id);
 if(u.error)alert(u.error.message);else{await load();alert("Đã áp dụng ✅")}
}
