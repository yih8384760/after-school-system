
const KEY='afterSchoolDesk_v1';
function loadData(){return cloudGet("/api/data")}
let data=loadData();
function save(){try{cloudPost("/api/data",data);refresh()}catch(e){alert(e.message+"。請重新整理後再操作，未儲存的修改不會生效。");data=loadData();refresh();throw e}}
function safeURL(v){try{let u=new URL(v);return ["https:","http:"].includes(u.protocol)?u.href:"#"}catch{return "#"}}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){let t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2100)}
function go(p){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===p));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===p));}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.page));
function setToday(){document.getElementById('attDate').value=localDay(new Date())}
function englishLevel(s){return s.english&&/^P[1-7]$/.test(s.englishLevel||'')?s.englishLevel:''}
function toggleEnglishLevel(){let on=stuEnglish.value==='true';englishLevelField.hidden=!on;englishLevelField.style.display=on?'':'none';stuEnglishLevel.disabled=!on;if(!on)stuEnglishLevel.value=''}
function promoteEnglish(level){if(!/^P[1-6]$/.test(level))return;let target='P'+(Number(level[1])+1),group=data.students.filter(s=>englishLevel(s)===level&&active52(s));if(!group.length)return toast('此班沒有學生');if(!confirm(`${level} 班 ${group.length} 人升至 ${target}？\n${group.map(s=>s.name).join('、')}\n請確認下一級原有學生是否已先升級。`))return;group.forEach(s=>s.englishLevel=target);resetStudentForm();save();toast(`${group.length} 人已升至 ${target}`)}
// 每週固定不進班：星期日=0，星期一=1，依此類推。
const weekdayNames524=['日','一','二','三','四','五','六'];
function offDays524(s){return Array.isArray(s?.offDays)?[...new Set(s.offDays.filter(n=>Number.isInteger(n)&&n>=0&&n<=6))]:[];}
function scheduledOff524(s,day){return !!s&&active52(s)&&offDays524(s).includes(new Date(day+'T12:00:00').getDay());}
function setOffDays524(s){document.querySelectorAll('#stuOffDays input').forEach(x=>x.checked=offDays524(s).includes(Number(x.value)));}
// V5.2.12 通常接送人員（複選）；僅供日常辨認，不代表接送授權。
function usualPickup5212(s){
 const allowed=['爸爸','媽媽','爺爺','奶奶','外公','阿姨','叔叔','哥哥'];
 const raw=Array.isArray(s?.usualPickupRoles)?s.usualPickupRoles:[];
 return allowed.filter(role=>raw.includes(role));
}
function setUsualPickup5212(s){
 const roles=usualPickup5212(s);
 document.querySelectorAll('#stuUsualPickup5212 input[type="checkbox"]').forEach(x=>x.checked=roles.includes(x.value));
}
function readUsualPickup5212(){
 return usualPickup5212({usualPickupRoles:[...document.querySelectorAll('#stuUsualPickup5212 input[type="checkbox"]:checked')].map(x=>x.value)});
}
function pickupText5212(s){
 return usualPickup5212(s).join('、')||'未設定';
}
function resetStudentForm(){
 setOffDays524(null);setUsualPickup5212(null);
 ['stuEditId','stuName','stuPhone','stuNote','stuParentNote529'].forEach(k=>document.getElementById(k).value='');
 el('stuParentLevel529').value='';
 stuStatus.value='在學';stuGroups.value='';stuGrade.value='';stuEnglish.value='false';toggleEnglishLevel();stuMath.value='false';stuForeign.value='無';
 studentFormTitle.textContent='新增學生';studentSaveBtn.textContent='新增學生';studentCancelBtn.style.display='none';
}
function addStudent(){
 let name=stuName.value.trim(),grade=stuGrade.value,id=Number(stuEditId.value);
 if(!name||!grade)return toast('請填寫姓名及年級');
 const parent=parentCare529({parentCare529:{level:el('stuParentLevel529').value,note:el('stuParentNote529').value.trim()}});
 if(parent.note.length>1000)return toast('家長備註限 1000 字');
 if(data.students.some(s=>s.name===name&&s.id!==id))return toast('已有同名學生，請確認');
 let record={name,grade,offDays:[...document.querySelectorAll('#stuOffDays input:checked')].map(x=>Number(x.value)),status:stuStatus.value,groups:stuGroups.value.split(',').map(x=>x.trim()).filter(Boolean),english:stuEnglish.value==='true',englishLevel:stuEnglish.value==='true'?stuEnglishLevel.value:'',math:stuMath.value==='true',foreign:stuForeign.value,phone:stuPhone.value.trim(),note:stuNote.value.trim(),parentCare529:parent,usualPickupRoles:readUsualPickup5212()};
 if(id){let s=data.students.find(x=>x.id===id);if(!s)return toast('找不到學生資料');Object.assign(s,record)}
 else data.students.push({id:Date.now(),...record});
 save();resetStudentForm();toast(id?'學生資料已修改':'學生已新增');
}
function editStudent(id){
 let s=data.students.find(x=>x.id===id);if(!s)return;
 stuStatus.value=s.status||'在學';stuGroups.value=(s.groups||[]).join(',');stuEditId.value=s.id;stuName.value=s.name;stuGrade.value=s.grade;
 if(stuGrade.value!==s.grade){stuGrade.add(new Option(s.grade,s.grade));stuGrade.value=s.grade}
 stuEnglish.value=String(!!s.english);toggleEnglishLevel();stuEnglishLevel.value=englishLevel(s);stuMath.value=String(!!s.math);stuForeign.value=s.foreign||'無';
 stuPhone.value=s.phone||'';stuNote.value=s.note||'';setOffDays524(s);setUsualPickup5212(s);
 const parent=parentCare529(s);el('stuParentLevel529').value=parent.level;el('stuParentNote529').value=parent.note;
 studentFormTitle.textContent='修改學生資料';studentSaveBtn.textContent='儲存修改';studentCancelBtn.style.display='inline-block';
 document.getElementById('students').scrollIntoView({behavior:'smooth'});
}
function delStudent(id){
 if(!confirm('確定將此學生標記為退班？歷史資料保留。'))return;
 let student=data.students.find(s=>s.id===id);if(student)student.status='退班';
 if(Number(stuEditId.value)===id)resetStudentForm();
 save();toast('學生已標記退班');
}
function renderStudents(){
 let q=(stuSearch.value||'').toLowerCase(),g=stuGradeFilter.value;
 let ef=englishLevelFilter.value,pf=el('stuParentFilter529').value;let a=data.students.filter(s=>{const p=parentCare529(s);return (s.name+s.grade+(s.note||'')+englishLevel(s)+p.level+p.note+usualPickup5212(s).join('、')).toLowerCase().includes(q)&&(g==='全部'||s.grade===g)&&(ef==='all'||ef==='none'&&!s.english||ef==='unset'&&s.english&&!englishLevel(s)||ef===englishLevel(s))&&(pf==='全部'||(pf==='尚未記錄'?!p.level&&!p.note:pf==='未分類'?!p.level&&!!p.note:p.level===pf));});englishPromotion.innerHTML=Array.from({length:7},(_,i)=>{let l='P'+(i+1),n=data.students.filter(s=>englishLevel(s)===l).length;return `<button class="secondary" ${i===6||!n?'disabled':''} onclick="promoteEnglish('${l}')">${l}班 ${n}人｜${i===6?'最高級數':'升至 P'+(i+2)}</button>`}).join('');
 stuCount.textContent=data.students.length;
 englishCount.textContent=data.students.filter(s=>s.english).length;
 mathCount.textContent=data.students.filter(s=>s.math).length;
 foreignCount.textContent=data.students.filter(s=>s.foreign&&s.foreign!=='無').length;
 stuTable.innerHTML=a.length?a.map(s=>`<tr><td><strong>${esc(s.name)}</strong></td><td>${esc(s.grade)}<small>${esc(s.status||'在學')} ${esc((s.groups||[]).join('、'))}</small></td><td><span class="pill ${s.english?'':'no'}">${s.english?(englishLevel(s)||'有／尚未分班'):'無'}</span></td><td><span class="pill ${s.math?'':'no'}">${s.math?'有':'無'}</span></td><td><span class="pill ${s.foreign&&s.foreign!=='無'?'':'no'}">${esc(s.foreign||'無')}</span></td><td>${esc(s.phone||'')}</td><td>${esc(s.note||'')}${offDays524(s).length?'<small>固定未進班：'+offDays524(s).map(n=>'週'+weekdayNames524[n]).join('、')+'</small>':''}</td><td>${parentCell529(s)}</td><td>${esc(pickupText5212(s))}</td><td><div class="right"><button class="secondary tiny" onclick="editStudent(${Number(s.id)})">修改</button><button class="danger tiny" onclick="delStudent(${Number(s.id)})">刪除</button></div></td></tr>`).join(''):'<tr><td colspan="10" class="empty">目前沒有符合條件的學生</td></tr>';
 let selected=attStudent.value;
 attStudent.innerHTML=data.students.map(s=>`<option value="${Number(s.id)}">${esc(s.name)}${s.grade?'｜'+esc(s.grade):''}</option>`).join('');
 if(!data.students.length)attStudent.innerHTML='<option value="">請先新增學生</option>';
 else if(data.students.some(s=>String(s.id)===selected))attStudent.value=selected;
}
function exportStudents(){
 let rows=[['學生姓名','年級','英文課','英文班別','數學課','外師課','電話','備註','在籍狀態','自訂班別'],...data.students.map(s=>[s.name,s.grade,s.english?'有':'無',englishLevel(s),s.math?'有':'無',s.foreign||'無',s.phone||'',s.note||'',s.status||'在學',(s.groups||[]).join(',')])];
 downloadStudentXlsx(rows,'學生課程名單.xlsx');
}
function saveAttendance(){let sid=Number(attStudent.value),date=attDate.value;if(!sid||!date)return toast('請先建立學生並選擇日期');let s=data.students.find(x=>x.id===sid);let old=data.attendance.find(x=>x.sid===sid&&x.date===date);if(old){old.status=attStatus.value;old.season=season.value}else data.attendance.push({id:Date.now(),sid,date,status:attStatus.value,season:season.value});save();toast('出席紀錄已儲存')}
function renderAttendance(){let fs=filterSeason.value,fm=filterMonth.value;let a=data.attendance.filter(x=>(fs==='全部'||x.season===fs)&&(!fm||x.date.startsWith(fm))).sort((x,y)=>y.date.localeCompare(x.date));aPresent.textContent=a.filter(x=>x.status==='出席').length;aLeave.textContent=a.filter(x=>x.status==='請假').length;aAbsent.textContent=a.filter(x=>x.status==='未到').length;attTable.innerHTML=a.length?a.map(x=>{let s=data.students.find(z=>z.id===x.sid);return `<tr><td>${x.date}</td><td>${esc(x.season)}</td><td>${esc(s?.name||'已刪除學生')}</td><td><span class="pill ${x.status==='請假'?'leave':x.status==='未到'?'no':''}">${x.status}</span></td><td><button class="danger tiny" onclick="delAttendance(${Number(x.id)})">刪除</button></td></tr>`}).join(''):'<tr><td colspan="5" class="empty">目前沒有符合條件的紀錄</td></tr>'}
function delAttendance(id){data.attendance=data.attendance.filter(x=>x.id!==id);save()}
function exportAttendance(){downloadStudentXlsx([['日期','假期','學生','狀態'],...data.attendance.map(x=>[x.date,x.season,name52(x.sid),x.status])],'出席紀錄.xlsx')}
// V5.2.8 行政文件：沿用原 files 陣列，只顯示行政文件，不移除其他分類。
function googleFileURL528(value){
 try{
  const u=new URL(value);
  return u.protocol==='https:'&&['drive.google.com','docs.google.com'].includes(u.hostname)&&!u.username&&!u.password&&!u.port?u.href:'';
 }catch{return '';}
}
function addFile(){
 const name=fileName.value.trim(),inputURL=fileUrl.value.trim();
 if(!name||!inputURL)return toast('請填寫檔案名稱及 Google 雲端硬碟網址');
 const url=googleFileURL528(inputURL);
 if(!url)return toast('請輸入有效的 Google 雲端硬碟或 Google 文件 HTTPS 連結');
 data.files.push({id:nextId(data.files),name,category:'行政文件',grade:'',url});
 save();
 fileName.value=fileUrl.value='';
 toast('行政文件連結已新增');
}
function renderFiles(){
 const a=data.files.filter(x=>x.category==='行政文件');
 fileList.innerHTML=a.length?a.map(x=>{
  const url=safeURL(x.url),id=Number(x.id);
  const open=url!=='#'?`<a class="secondary tiny" href="${esc(url)}" target="_blank" rel="noopener noreferrer">開啟</a>`:'<button class="secondary tiny" disabled title="原連結格式無效">開啟</button>';
  const remove=Number.isSafeInteger(id)?`<button class="danger tiny" onclick="delFile(${id})">刪除</button>`:'<button class="danger tiny" disabled>刪除</button>';
  return `<div class="fileitem"><div><strong>📄 ${esc(x.name)}</strong><small>行政文件</small></div><div class="right">${open}${remove}</div></div>`;
 }).join(''):'<div class="empty">尚未新增行政文件連結</div>';
}
function delFile(id){
 const index=data.files.findIndex(x=>x.category==='行政文件'&&Number(x.id)===id);
 if(index===-1)return;
 if(!confirm('確定刪除「'+data.files[index].name+'」的連結？不會刪除 Google 雲端硬碟中的原始檔案。'))return;
 data.files.splice(index,1);
 save();
 toast('行政文件連結已刪除');
}
function addTodo(){let t=todoText.value.trim();if(!t)return toast('請輸入待辦內容');data.todos.push({id:Date.now(),text:t,date:todoDate.value,done:false});todoText.value='';save();toast('待辦已新增')}
function toggleTodo(id){let x=data.todos.find(t=>t.id===id);if(x)x.done=!x.done;save()}
function delTodo(id){data.todos=data.todos.filter(x=>x.id!==id);save()}
function renderTodos(){todoList.innerHTML=data.todos.length?data.todos.slice().sort((a,b)=>a.done-b.done).map(x=>`<div class="fileitem"><div><label style="display:flex;gap:9px;align-items:center"><input type="checkbox" style="width:auto" ${x.done?'checked':''} onchange="toggleTodo(${Number(x.id)})"><span style="${x.done?'text-decoration:line-through;color:#9aa5b5':''}">${esc(x.text)}<small style="display:block">${x.date?'期限：'+x.date:'未設定期限'}</small></span></label></div><button class="danger tiny" onclick="delTodo(${Number(x.id)})">刪除</button></div>`).join(''):'<div class="empty">目前沒有待辦事項</div>'}
function saveMemo(){data.memo=memo.value;save();memoStatus.textContent='已儲存';toast('備忘錄已儲存')}
function backupData(){if(!identity.boss)return;download(JSON.stringify(data,null,2),'櫃檯助手資料備份.json','application/json')}
function restoreData(e){if(!identity.boss)return;let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!d.students||!d.attendance||!d.files||!d.todos)throw 0;if(confirm('匯入會覆蓋目前資料，確定繼續？')){data=d;save();memo.value=data.memo||'';toast('備份匯入成功')}}catch{toast('檔案格式不正確')}e.target.value=''};r.readAsText(f)}
function download(content,name,type){let b=new Blob([content],{type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
function refresh(){initV3();renderV3();renderDaily();renderSchedule();renderStudents();renderAttendance();renderFiles();renderTodos();renderWork529();document.getElementById('sTotal').textContent=data.students.length;let today=localDay(new Date()),a=data.attendance.filter(x=>x.date===today);document.getElementById('sPresent').textContent=a.filter(x=>x.status==='出席').length;document.getElementById('sLeave').textContent=a.filter(x=>x.status==='請假').length;document.getElementById('sTodo').textContent=data.todos.filter(x=>!x.done).length;document.getElementById('todaySummary').textContent=a.length?`今日共登記 ${a.length} 人：出席 ${a.filter(x=>x.status==='出席').length} 人、請假 ${a.filter(x=>x.status==='請假').length} 人、未到 ${a.filter(x=>x.status==='未到').length} 人。`:'尚無今日紀錄。'}

const el=id=>document.getElementById(id);let month=new Date();month.setDate(1);let audioCtx=null,ringTimer=null,alertQueue=[];
function initSchedule(){data.events=Array.isArray(data.events)?data.events:[];data.alarms=Array.isArray(data.alarms)?data.alarms:[];}
function localDay(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function localStamp(d){return localDay(d)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function moveMonth(n){month.setMonth(month.getMonth()+n);renderSchedule()}
function renderSchedule(){initSchedule();el('calTitle').textContent=month.getFullYear()+' 年 '+(month.getMonth()+1)+' 月';let h=['日','一','二','三','四','五','六'].map(x=>`<div style="text-align:center;color:#738096">${x}</div>`).join('');for(let i=0;i<month.getDay();i++)h+='<div></div>';let count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();for(let i=1;i<=count;i++){let day=localDay(new Date(month.getFullYear(),month.getMonth(),i));let events=data.events.filter(e=>e.time.slice(0,10)===day);h+=`<button onclick="pickDay('${day}')" style="min-height:72px;overflow:hidden;word-break:break-all;text-align:left;align-self:stretch;border:1px solid #e7edf4;border-radius:8px;padding:5px;background:${day===localDay(new Date())?'#eaf1ff':'white'}"><strong>${i}</strong>${events.map(e=>'<div style="font-size:11px;color:#315fbd">'+esc((e.allDay?'全天｜':'')+e.name)+'</div>').join('')}</button>`}el('calGrid').innerHTML=h;el('eventList').innerHTML=data.events.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(e=>`<div class="fileitem"><div><strong>${esc(e.name)}</strong><small>${esc(eventDisplay(e))}｜${esc(eventReminder(e))}${e.fired?'｜已提醒':''}</small></div><div class="right"><button class="secondary tiny" onclick="editEvent(${Number(e.id)})">修改</button><button class="danger tiny" onclick="removeSchedule('events',${Number(e.id)})">刪除</button></div></div>`).join('')||'<div class="empty">尚無行程</div>';let labels={once:'僅一次',daily:'每天',weekdays:'週一至週五',weekly:'每週'};el('alarmList').innerHTML=data.alarms.map(a=>`<div class="fileitem"><div><strong>${esc(a.name)}</strong><small>${esc(a.time.replace('T',' '))}｜${labels[a.repeat]}｜${a.enabled?'啟用':'停用'}</small></div><div class="right"><button class="secondary tiny" onclick="toggleAlarm(${Number(a.id)})">${a.enabled?'停用':'啟用'}</button><button class="secondary tiny" onclick="editAlarm(${Number(a.id)})">修改</button><button class="danger tiny" onclick="removeSchedule('alarms',${Number(a.id)})">刪除</button></div></div>`).join('')||'<div class="empty">尚無鬧鐘</div>'}
function toggleAllDay(){let t=el('eventTime'),v=t.value,all=el('eventAllDay').checked;t.type=all?'date':'datetime-local';t.value=v?(all?v.slice(0,10):v.slice(0,10)+'T09:00'):'';el('eventTimeLabel').textContent=all?'日期（全天）':'日期及時間';}
function eventDisplay(e){return e.allDay?e.time.slice(0,10)+' 全天':e.time.replace('T',' ')}
function eventReminder(e){return e.lead===-1?'不提醒':(e.lead===0?'準時提醒':'提前 '+e.lead+' 分鐘')+(e.allDay?'（以當日 00:00 為基準）':'')}
function pickDay(d){clearEvent();el('eventTime').value=d+'T09:00';el('eventName').focus()}
function clearEvent(){el('eventId').value='';el('eventName').value='';el('eventAllDay').checked=false;toggleAllDay();el('eventTime').value='';el('eventLead').value='0'}
function clearAlarm(){el('alarmId').value='';el('alarmName').value='';el('alarmTime').value='';el('alarmRepeat').value='once'}
function saveEvent(){let name=el('eventName').value.trim(),time=el('eventTime').value,lead=Number(el('eventLead').value),id=Number(el('eventId').value)||Date.now();if(!name||!time)return toast('請填寫行程名稱及時間');data.events=data.events.filter(e=>e.id!==id);data.events.push({id,name,time:el('eventAllDay').checked?time+'T00:00':time,allDay:el('eventAllDay').checked,lead,fired:false});clearEvent();save();toast('行程已儲存')}
function saveAlarm(){let name=el('alarmName').value.trim(),time=el('alarmTime').value,repeat=el('alarmRepeat').value,id=Number(el('alarmId').value)||Date.now();if(!name||!time)return toast('請填寫鬧鐘名稱及時間');if(new Date(time)<=new Date())return toast('請設定未來的提醒時間');data.alarms=data.alarms.filter(e=>e.id!==id);data.alarms.push({id,name,time,repeat,enabled:true});clearAlarm();save();toast('鬧鐘已儲存')}
function editEvent(id){let e=data.events.find(x=>x.id===id);el('eventId').value=id;el('eventName').value=e.name;el('eventAllDay').checked=!!e.allDay;toggleAllDay();el('eventTime').value=e.allDay?e.time.slice(0,10):e.time;el('eventLead').value=e.lead;el('eventName').focus()}
function editAlarm(id){let a=data.alarms.find(x=>x.id===id);el('alarmId').value=id;el('alarmName').value=a.name;el('alarmTime').value=a.time;el('alarmRepeat').value=a.repeat;el('alarmName').focus()}
function removeSchedule(k,id){if(confirm('確定刪除？')){data[k]=data[k].filter(x=>x.id!==id);save()}}
function toggleAlarm(id){let a=data.alarms.find(x=>x.id===id);if(!a.enabled&&new Date(a.time)<=new Date()){editAlarm(id);return toast('請重新設定未來時間後儲存')}a.enabled=!a.enabled;save()}
async function enableAlerts(){try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();await audioCtx.resume()}catch{}let status='鈴聲'+(audioCtx?.state==='running'?'已啟用':'無法啟用');try{if('Notification'in window){let p=await Notification.requestPermission();status+='；桌面通知：'+(p==='granted'?'已允許':'未允許')}}catch{status+='；桌面通知不支援'}el('alertStatus').textContent=status}
function beep(){if(!audioCtx||audioCtx.state!=='running')return;[0,.25,.5].forEach(t=>{let o=audioCtx.createOscillator(),g=audioCtx.createGain(),n=audioCtx.currentTime+t;o.frequency.value=880;g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+.18);o.connect(g);g.connect(audioCtx.destination);o.start(n);o.stop(n+.2)})}
function showAlert(msg){alertQueue.push(msg);el('reminderText').textContent=alertQueue.join('\n');el('reminderOverlay').style.display='flex';if(!ringTimer){beep();ringTimer=setInterval(beep,1800)}try{if('Notification'in window&&Notification.permission==='granted')new Notification('櫃檯助手提醒',{body:msg})}catch{}}
function dismissAlert(){clearInterval(ringTimer);ringTimer=null;alertQueue=[];el('reminderOverlay').style.display='none'}
async function testAlert(){await enableAlerts();showAlert('這是一則測試提醒')}
function checkSchedule(){if(window.deskLocked)return;checkClasses();initSchedule();let now=new Date(),changed=false;for(let e of data.events){if(e.lead!==-1&&!e.fired&&now.getTime()>=new Date(e.time).getTime()-e.lead*60000){e.fired=true;changed=true;showAlert('行事曆：'+e.name+'（'+eventDisplay(e)+'）')}}for(let a of data.alarms){if(a.enabled&&new Date(a.time)<=now){showAlert('鬧鐘：'+a.name);changed=true;if(a.repeat==='once')a.enabled=false;else{let d=new Date(a.time);do{d.setDate(d.getDate()+(a.repeat==='weekly'?7:1));if(a.repeat==='weekdays')while(d.getDay()===0||d.getDay()===6)d.setDate(d.getDate()+1)}while(d<=now);a.time=localStamp(d)}}}if(changed)save()}
document.getElementById('today').textContent=new Date().toLocaleDateString('zh-TW',{year:'numeric',month:'long',day:'numeric',weekday:'long'});initV3();bookDate.value=shiftDate.value=localDay(new Date());setToday();dailyDate.value=localDay(new Date());document.getElementById('memo').value=data.memo||'';refresh();

// Generate a real XLSX (OOXML ZIP), without external libraries.
function makeStudentXlsx(rows){
 const enc=new TextEncoder(), ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main', rel='http://schemas.openxmlformats.org/package/2006/relationships', office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const xml=v=>String(v??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const sheet=rows.map((r,i)=>`<row r="${i+1}">${r.map((v,j)=>`<c r="${String.fromCharCode(65+j)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`).join('')}</row>`).join('');
 const files={
 '[Content_Types].xml':`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
 '_rels/.rels':`<Relationships xmlns="${rel}"><Relationship Id="rId1" Type="${office}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
 'xl/workbook.xml':`<workbook xmlns="${ns}" xmlns:r="${office}"><sheets><sheet name="學生名單" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${rel}"><Relationship Id="rId1" Type="${office}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="6" width="16" customWidth="1"/><col min="7" max="7" width="20" customWidth="1"/><col min="8" max="8" width="40" customWidth="1"/></cols><sheetData>${sheet}</sheetData></worksheet>`};
 const crc=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
 const parts=[],central=[];let offset=0,cs=0;
 for(const [name,content] of Object.entries(files)){const n=enc.encode(name),b=enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+content),c=crc(b),h=new Uint8Array(30),d=new DataView(h.buffer),z=new Uint8Array(46),e=new DataView(z.buffer);d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint16(12,33,true);d.setUint32(14,c,true);d.setUint32(18,b.length,true);d.setUint32(22,b.length,true);d.setUint16(26,n.length,true);e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(14,33,true);e.setUint32(16,c,true);e.setUint32(20,b.length,true);e.setUint32(24,b.length,true);e.setUint16(28,n.length,true);e.setUint32(42,offset,true);parts.push(h,n,b);central.push(z,n);offset+=h.length+n.length+b.length;cs+=z.length+n.length;}
 const end=new Uint8Array(22),d=new DataView(end.buffer);d.setUint32(0,0x06054b50,true);d.setUint16(8,Object.keys(files).length,true);d.setUint16(10,Object.keys(files).length,true);d.setUint32(12,cs,true);d.setUint32(16,offset,true);return new Blob([...parts,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function downloadStudentXlsx(rows,name){download(makeStudentXlsx(rows),name,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}

function downloadStudentTemplate(){downloadStudentXlsx([['學生姓名','年級','英文課','英文班別','數學課','外師課','電話','備註','在籍狀態','自訂班別']],'學生名單匯入範本.xlsx')}
function parseCSV(t){let rows=[],r=[],v='',q=false;t=t.replace(/^\uFEFF/,'');for(let i=0;i<t.length;i++){let c=t[i];if(c==='"'){if(q&&t[i+1]==='"'){v+='"';i++}else q=!q}else if(!q&&c===','){r.push(v);v=''}else if(!q&&(c==='\n'||c==='\r')){if(c==='\r'&&t[i+1]==='\n')i++;r.push(v);rows.push(r);r=[];v=''}else v+=c}if(q)throw Error('CSV 引號未關閉');if(v||r.length){r.push(v);rows.push(r)}return rows}
async function readXlsx(file){let b=new Uint8Array(await file.arrayBuffer()),d=new DataView(b.buffer),u16=i=>d.getUint16(i,true),u32=i=>d.getUint32(i,true),end=b.length-22;while(end>=Math.max(0,b.length-65557)&&u32(end)!==0x06054b50)end--;if(end<0||u32(end)!==0x06054b50)throw Error('無法讀取 Excel 檔案');let pos=u32(end+16),entries={},dec=new TextDecoder();for(let n=0;n<u16(end+10);n++){if(u32(pos)!==0x02014b50)throw Error('Excel 格式錯誤');let len=u16(pos+28),name=dec.decode(b.slice(pos+46,pos+46+len));entries[name]={method:u16(pos+10),size:u32(pos+20),offset:u32(pos+42)};pos+=46+len+u16(pos+30)+u16(pos+32)}async function xml(name){let e=entries[name];if(!e)return null;let p=e.offset+30+u16(e.offset+26)+u16(e.offset+28),raw=b.slice(p,p+e.size);if(e.method===8)raw=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else if(e.method!==0)throw Error('不支援此 Excel 壓縮格式');let doc=new DOMParser().parseFromString(dec.decode(raw),'application/xml');if(doc.querySelector('parsererror'))throw Error('Excel XML 格式錯誤');return doc}let shared=await xml('xl/sharedStrings.xml'),strings=shared?Array.from(shared.getElementsByTagName('si')).map(x=>Array.from(x.getElementsByTagName('t')).map(t=>t.textContent).join('')):[];let wb=await xml('xl/workbook.xml'),rels=await xml('xl/_rels/workbook.xml.rels'),first=wb?.getElementsByTagName('sheet')[0],rid=first?.getAttribute('r:id'),rel=Array.from(rels?.getElementsByTagName('Relationship')||[]).find(x=>x.getAttribute('Id')===rid),target=rel?.getAttribute('Target')||'worksheets/sheet1.xml',sheet=await xml(target.startsWith('/')?target.slice(1):'xl/'+target);if(!sheet)throw Error('找不到第一張工作表');return Array.from(sheet.getElementsByTagName('row')).map(row=>{let a=[];for(let c of row.getElementsByTagName('c')){let col=(c.getAttribute('r')||'A').match(/^[A-Z]+/)[0],i=0;for(let ch of col)i=i*26+ch.charCodeAt(0)-64;let v=c.getElementsByTagName('v')[0]?.textContent||'',t=c.getAttribute('t');a[i-1]=t==='s'?strings[Number(v)]||'':t==='inlineStr'?Array.from(c.getElementsByTagName('t')).map(x=>x.textContent).join(''):v}return a})}
async function importStudents(){let f=document.getElementById('studentImport').files[0],report=document.getElementById('importReport');if(!f)return toast('請先選擇檔案');try{let rows=f.name.toLowerCase().endsWith('.xlsx')?await readXlsx(f):parseCSV(await f.text());let h=(rows.shift()||[]).map(x=>String(x||'').trim()),idx=names=>h.findIndex(x=>names.includes(x)),cols=[idx(['學生姓名','姓名']),idx(['年級','年級／班級']),idx(['英文課','英文']),idx(['數學課','數學']),idx(['外師課','外師']),idx(['電話','家長聯絡電話']),idx(['備註']),idx(['英文班別','英文班級']),idx(['在籍狀態']),idx(['自訂班別'])];if(cols[0]<0||cols[1]<0)throw Error('第一列必須包含學生姓名及年級');let next=data.students.map(x=>({...x})),added=0,updated=0,skipped=0,errors=[],yes=v=>['有','有上課','是','true','1','✓','v','yes'].includes(v.toLowerCase()),no=v=>['','無','未上課','否','false','0','no','沒有'].includes(v.toLowerCase());let id=Math.max(Date.now(),...next.map(x=>Number(x.id)||0));for(let [i,row] of rows.entries()){let [name,grade,en,ma,fo,phone,note,level,status,groups]=cols.map(c=>String(row[c]??'').trim());if(!row.some(x=>String(x??'').trim()))continue;let grades=['一','二','三','四','五','六'];if(/^[1-6]$/.test(grade))grade=grades[Number(grade)-1]+'年級';let foreign=fo.replace(/\s/g,'');if(['45','45分鐘'].includes(foreign))foreign='45分鐘';else if(['90','90分鐘','1.5小時','1.5','一個半小時','一小時半'].includes(foreign))foreign='1.5小時';else if(no(foreign))foreign='無';else foreign=null;let direct=en.toUpperCase(),lv=level.toUpperCase();if(/^P[1-7]$/.test(direct)){if(!lv)lv=direct;en='有'}if(!name||!grade||(lv&&(!/^P[1-7]$/.test(lv)||!yes(en)))||(!yes(en)&&!no(en))||(!yes(ma)&&!no(ma))||!foreign){errors.push('第 '+(i+2)+' 列：姓名、年級或課程格式不正確');continue}let old=next.find(x=>x.name===name&&x.grade===grade),record={name,grade,...(['在學','停課','退班','畢業'].includes(status)?{status}:{}),...(cols[9]>=0?{groups:groups.split(',').map(x=>x.trim()).filter(Boolean)}:{}),english:yes(en),englishLevel:yes(en)?(lv|| (cols[7]<0?englishLevel(old||{}):'')):'',math:yes(ma),foreign,phone,note};if(old){if(importMode.value==='update'){Object.assign(old,record);updated++}else skipped++}else{next.push({id:++id,...record});added++}}let msg=`新增 ${added} 筆、更新 ${updated} 筆、略過 ${skipped} 筆、錯誤 ${errors.length} 筆`;report.textContent=msg+(errors.length?'\n'+errors.join('\n'):'');if(!(added+updated))return;if(confirm(msg+'。確定匯入有效資料？')){data.students=next;save();toast('學生名單匯入完成');document.getElementById('studentImport').value=''}}catch(e){report.textContent='匯入失敗：'+e.message}}
setInterval(checkSchedule,1000);

// V2: daily attendance, pickup and parent contacts
function initV2(){if(!Array.isArray(data.pickups))data.pickups=[];if(!Array.isArray(data.contacts))data.contacts=[];}
function nextId(rows){return Math.max(Date.now(),...rows.map(r=>Number(r.id)||0))+1;}
function optionsFor(values,current){return values.map(v=>`<option ${v===current?'selected':''}>${esc(v)}</option>`).join('');}
function renderDaily(){initV2();let day=dailyDate.value||localDay(new Date());let rows=data.students.filter(s=>active52(s)||data.attendance.some(x=>x.sid===s.id&&x.date===day)||data.pickups.some(x=>x.sid===s.id&&x.date===day)).map(s=>{let a=data.attendance.find(x=>x.sid===s.id&&x.date===day),p=data.pickups.find(x=>x.sid===s.id&&x.date===day),off=scheduledOff524(s,day);return `<tr data-sid="${Number(s.id)}"><td>${esc(s.name)}${off?'<small>固定未進班</small>':''}</td><td>${esc(s.grade)}</td><td><select class="daily-att">${['未登記','出席','請假','未到'].map(v=>`<option value="${esc(v)}" ${v===(a?.status||(off?'未到':'未登記'))?'selected':''}>${esc(v==='出席'?'進班':v==='未到'?'未進班':v)}</option>`).join('')}</select></td><td>${esc(pickupText5212(s))}</td><td><select class="daily-pick">${optionsFor(['未登記','已到班','已接走'],p?.status||'未登記')}</select></td><td><input class="daily-note" value="${esc(p?.note||'')}"></td></tr>`});dailyRows.innerHTML=rows.join('')||'<tr><td colspan="6" class="empty">請先建立學生名冊</td></tr>';let ps=data.pickups.filter(x=>x.date===day);dailySummary.textContent=`已到班 ${ps.filter(x=>x.status==='已到班').length} 人｜已接走 ${ps.filter(x=>x.status==='已接走').length} 人（已儲存紀錄）｜固定未進班 ${data.students.filter(s=>scheduledOff524(s,day)).length} 人（排程）`;}
function bulkPresent(){dailyRows.querySelectorAll('.daily-att').forEach(x=>{if(x.value==='未登記'&&!scheduledOff524(data.students.find(s=>s.id===Number(x.closest('tr').dataset.sid)),dailyDate.value))x.value='出席'});}
function saveDaily(){let date=dailyDate.value;if(!date)return toast('請選擇日期');initV2();for(let row of dailyRows.querySelectorAll('tr[data-sid]')){let sid=Number(row.dataset.sid),status=row.querySelector('.daily-att').value,pick=row.querySelector('.daily-pick').value,note=row.querySelector('.daily-note').value.trim();let a=data.attendance.find(x=>x.sid===sid&&x.date===date);if(status==='未登記'){if(a)data.attendance=data.attendance.filter(x=>x!==a)}else if(a){if(a.status!==status)a.status=status;}else data.attendance.push({id:nextId(data.attendance),sid,date,status,season:dailySeason.value});let p=data.pickups.find(x=>x.sid===sid&&x.date===date);if(pick==='未登記'&&!note){if(p)data.pickups=data.pickups.filter(x=>x!==p)}else if(p)Object.assign(p,{status:pick,note});else data.pickups.push({id:nextId(data.pickups),sid,date,status:pick,note});}save();toast('每日紀錄已儲存');}
// V3: independent booking, dinner, timetable, folders, handover and preferences.
function initV3(){for(const k of ['bookings','classes','folders','shifts','classFired'])if(!Array.isArray(data[k]))data[k]=[];data.prefs=data.prefs||{};}
function renderV3(){renderBooking();renderClasses();renderFolders();renderShift();applyPrefs();}
function bookingDates527(){let a=bookDate.value,b=bookEnd.value||a;if(!a||b<a)return [];let dates=[];let d=new Date(a+'T12:00:00Z');for(let i=0;i<370;i++,d.setUTCDate(d.getUTCDate()+1)){let k=d.toISOString().slice(0,10);if(k>b)return dates;if(!bookWeekdays.checked||![0,6].includes(d.getUTCDay()))dates.push(k);}return [];}
function renderBooking(){let dates=bookingDates527(),keys=new Set(dates),rows=data.bookings.filter(r=>keys.has(r.date)&&r.season===bookSeason.value);bookRows.innerHTML=data.students.filter(s=>active52(s)||rows.some(r=>r.sid===s.id)).map(s=>{let a=rows.filter(r=>r.sid===s.id);return `<tr data-sid="${Number(s.id)}"><td>${esc(s.name)}</td><td>進班 ${a.filter(r=>r.status==='到班').length} 日／未進班 ${a.filter(r=>r.status==='不到班').length} 日</td><td><select><option value="">不變更</option><option value="到班">預計進班</option><option value="不到班">預計未進班</option><option value="未回覆">未回覆</option></select></td></tr>`}).join('');bookSummary.textContent=`選定 ${dates.length} 日｜預計進班 ${rows.filter(r=>r.status==='到班').length} 人次｜預計未進班 ${rows.filter(r=>r.status==='不到班').length} 人次`;}
function bookAll(v){for(let r of bookRows.rows)r.querySelector('select').value=v;}
function saveBooking(){let dates=bookingDates527(),edits=[...bookRows.rows].map(r=>({sid:Number(r.dataset.sid),status:r.querySelector('select').value})).filter(r=>r.status),season=bookSeason.value;if(!dates.length||!edits.length)return toast('請選擇有效日期區間及學生設定（最多369日）');if(!confirm(`確定更新 ${edits.length} 位學生、${dates.length} 日的預計出席？既有期間設定將被覆蓋，晚餐不變。`))return;try{let fresh=loadData(),list=fresh.bookings||[],map=new Map(list.map(r=>[r.date+'|'+r.sid,r]));for(let date of dates)for(let e of edits){let key=date+'|'+e.sid,old=map.get(key);if(old){old.status=e.status;old.season=season;}else{let r={date,sid:e.sid,status:e.status,season,dinner:'未確認',price:null};list.push(r);map.set(key,r);}}fresh.bookings=list;cloudPost('/api/data',fresh);data=loadData();refresh();bookStatus.textContent='已儲存並重新讀取雲端出席設定';}catch(e){bookStatus.textContent='儲存或確認失敗：'+e.message;}}
function exportBooking527(){let keys=new Set(bookingDates527());downloadStudentXlsx([['日期','假期','學生','預計出席'],...data.bookings.filter(r=>keys.has(r.date)&&r.season===bookSeason.value).map(r=>[r.date,r.season,name52(r.sid),({'到班':'預計進班','不到班':'預計未進班'})[r.status]||'未回覆'])],'寒暑假出席.xlsx');}
function renderClasses(){let old=classStudent.value;classStudent.innerHTML=data.students.map(s=>`<option value="${Number(s.id)}">${esc(s.name)}</option>`).join('');if(old)classStudent.value=old;classList.innerHTML=data.classes.slice().sort((a,b)=>a.day-b.day||a.start.localeCompare(b.start)).map(c=>`<div class="fileitem"><div>${esc(data.students.find(s=>s.id===c.sid)?.name||'已刪除學生')}｜星期${esc('日一二三四五六'[c.day]||'')}｜${esc(c.subject)} ${esc(c.start)}–${esc(c.end)}｜${c.alert?'提醒':'不提醒'}</div><div><button onclick="editClass(${Number(c.id)})">修改</button> <button onclick="removeV3('classes',${Number(c.id)})">刪除</button></div></div>`).join('')}
function clearClass(){classId.value='';classStart.value=classEnd.value='';classAlert.checked=true}
function saveClass(){if(!classStudent.value||!classStart.value||!classEnd.value||classStart.value>=classEnd.value)return toast('請確認學生與起訖時間');let id=Number(classId.value)||nextId(data.classes),r={id,sid:Number(classStudent.value),subject:classSubject.value,day:Number(classDay.value),start:classStart.value,end:classEnd.value,alert:classAlert.checked};data.classes=data.classes.filter(x=>x.id!==id);data.classes.push(r);clearClass();save()}
function editClass(id){let c=data.classes.find(x=>x.id===id);classId.value=id;classStudent.value=c.sid;classSubject.value=c.subject;classDay.value=c.day;classStart.value=c.start;classEnd.value=c.end;classAlert.checked=c.alert}
function checkClasses(){initV3();let n=new Date(),day=localDay(n),t=localStamp(n).slice(11,16),changed=false;for(let c of data.classes.filter(c=>c.alert&&c.day===n.getDay()))for(let k of ['start','end']){let key=day+'-'+c.id+'-'+k;if(c[k]===t&&!data.classFired.includes(key)){let s=data.students.find(s=>s.id===c.sid);if(!s)continue;data.classFired.push(key);changed=true;showAlert(s.name+' '+c.subject+(k==='start'?' 上課':' 下課'))}}if(changed){data.classFired=data.classFired.filter(k=>k.startsWith(day));save()}}
function removeV3(k,id){if(confirm('確定刪除？')){data[k]=data[k].filter(x=>x.id!==id);save()}}
function renderFolders(){folderList.innerHTML=data.folders.map(f=>`<div class="fileitem"><div>${esc(f.name)}<small>${esc(f.path)}</small></div><div><button onclick="openFolder(${Number(f.id)})">開啟</button> <button onclick="removeV3('folders',${Number(f.id)})">刪除</button></div></div>`).join('')}
function saveFolder(){if(!folderName.value.trim()||!folderPath.value.trim())return toast('請填寫名稱及路徑');data.folders.push({id:nextId(data.folders),name:folderName.value.trim(),path:folderPath.value.trim()});folderName.value=folderPath.value='';save()}
function openFolder(id){let f=data.folders.find(x=>x.id===id);try{let u=new URL(f.path);if(u.protocol!=="https:")throw Error();window.open(u.href,"_blank","noopener,noreferrer")}catch{alert("請改用 HTTPS 雲端資料夾連結")}}
function shiftStatus(message,ok=false){let e=el('shiftStatus');e.textContent=message;e.style.color=ok?'#168454':'#b45309'}
function renderShift(){initV3();let r=data.shifts.find(x=>x.date===el('shiftDate').value);el('shiftTeacher').value=r?.teacher||'';el('shiftText').value=r?.text||'';shiftStatus(r?'已有儲存紀錄':'當日尚無紀錄',!!r)}
function writeShift(remove=false){let date=el('shiftDate').value,teacher=el('shiftTeacher').value,text=el('shiftText').value; if(!date||(!remove&&!text.trim()))return shiftStatus('請填寫日期及交班事項');let btn=el('shiftSaveBtn');btn.disabled=true;try{initV3();let next={...data,shifts:data.shifts.filter(x=>x.date!==date)};if(!remove)next.shifts.push({date,teacher,text});cloudPost('/api/data',next);data=next;try{data=loadData();initV3();renderShift();let r=data.shifts.find(x=>x.date===date);if(remove?!!r:(!r||r.teacher!==teacher||r.text!==text))throw Error('雲端紀錄與本次操作不一致');shiftStatus(remove?'已刪除當日紀錄（雲端確認）':'已儲存當日交班（雲端確認）',true);toast(remove?'已刪除':'交班已儲存')}catch(e){shiftStatus('已送出，但無法確認最新雲端紀錄：'+e.message)}}catch(e){shiftStatus('儲存失敗：'+e.message+'。請先複製交班內容，再重新整理。');el('shiftTeacher').value=teacher;el('shiftText').value=text}finally{btn.disabled=false}}
function saveShift(){writeShift()}
function deleteShift(){if(confirm('刪除當日交班？'))writeShift(true)}
function applyPrefs(){let p=JSON.parse(localStorage.getItem("desk-prefs-"+(session?.user?.id||""))||"{}");customTitle.value=p.brand5211===true&&typeof p.title==='string'&&p.title.trim()?p.title.trim():'櫃檯助手';customTheme.value=p.theme||'blue';customFont.value=p.font||'15';document.querySelector('.brand h1').textContent=customTitle.value;document.title=customTitle.value;document.body.style.fontSize=customFont.value+'px';let colors={blue:'#4778d8',green:'#36866a',purple:'#8060b7'};document.documentElement.style.setProperty('--blue',colors[customTheme.value]||colors.blue);document.querySelector('header').style.background=colors[customTheme.value]||colors.blue}
function savePrefs(){localStorage.setItem("desk-prefs-"+session.user.id,JSON.stringify({brand5211:true,title:customTitle.value.trim()||'櫃檯助手',theme:customTheme.value,font:customFont.value}));applyPrefs()}
function apiPost(path,obj){return cloudPost(path,obj)}
function changePassword(){let old=prompt('目前密碼'),password=prompt('新密碼（至少 8 字元）');if(old===null||password===null)return;try{apiPost('/api/password',{old,password});lockDesk()}catch(e){alert(e.message)}}
function lockDesk(){window.deskLocked=true;dismissAlert();try{apiPost('/api/lock',{})}finally{location.replace("index.html")}}
// V5.2.13：閒置自動登出時間，每個登入帳號於本瀏覽器獨立記憶。
const idleOptions5213=['10','30','60','120','never'];
function idleKey5213(){return session?.user?.id?'desk-idle-'+session.user.id:null}
function readIdle5213(){
 const key=idleKey5213();if(!key)return '10';
 try{const saved=localStorage.getItem(key);return idleOptions5213.includes(saved)?saved:'10'}catch{return '10'}
}
let idleTimeout5213=readIdle5213();
let lastAction=Date.now();
function renderIdle5213(){
 const field=el('idleTimeout5213'),status=el('idleStatus5213');
 if(field)field.value=idleTimeout5213;
 if(status)status.textContent=idleTimeout5213==='never'?'目前設定：永不因閒置自動登出':'目前設定：閒置 '+idleTimeout5213+' 分鐘自動登出';
}
function saveIdle5213(){
 if(window.deskLocked)return;
 const field=el('idleTimeout5213'),key=idleKey5213(),next=field?.value;
 if(!key||!idleOptions5213.includes(next))return toast('請選擇有效的登出時間');
 if(next==='never'&&idleTimeout5213!=='never'&&!confirm('取消閒置自動登出後，離開座位時請手動鎖定，以免他人看到學生及家長資料。確定套用？')){
  renderIdle5213();return;
 }
 try{localStorage.setItem(key,next)}catch{renderIdle5213();return toast('無法儲存登出時間，保留原設定。請確認瀏覽器允許網站儲存資料。')}
 idleTimeout5213=next;lastAction=Date.now();renderIdle5213();toast('閒置登出時間已儲存');
}
function checkIdle5213(now=Date.now()){
 if(window.deskLocked||idleTimeout5213==='never')return false;
 if(now-lastAction>=Number(idleTimeout5213)*60000){lockDesk();return true}
 return false;
}
function noteActivity5213(event){
 if(window.deskLocked||event?.isTrusted===false)return;
 const now=Date.now();
 // 背景分頁計時器可能延遲；回來操作時先檢查是否已逾時。
 if(checkIdle5213(now))return;
 lastAction=now;
}
for(const eventName of ['pointerdown','pointermove','keydown','wheel','touchstart','touchmove','input','click']){
 document.addEventListener(eventName,noteActivity5213,{capture:true,passive:true});
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkIdle5213()});
window.addEventListener('pageshow',()=>checkIdle5213());
window.addEventListener('storage',event=>{
 const key=idleKey5213();if(!key||(event.key!==null&&event.key!==key))return;
 idleTimeout5213=readIdle5213();renderIdle5213();checkIdle5213();
});
setInterval(()=>checkIdle5213(),10000);
renderIdle5213();

// V4: financial records are separate from shared administrative state.
function apiGet(path){return cloudGet(path)}
const identity=apiGet('/api/me');
let finance=null;
const rateLabels={base:'安親月費',english:'英文月費',math:'數學月費',foreign45:'外師45分鐘月費',foreign60:'外師1.5小時月費',dinner:'每份晚餐'};
function num(id){let x=document.getElementById(id);if(x.value===''||!Number.isSafeInteger(Number(x.value))||Number(x.value)<0)throw Error('請填寫非負整數');return Number(x.value)}
function safeAction(fn){try{fn()}catch(e){alert(e.message)}}
function saveRates(){safeAction(()=>{finance=apiPost('/api/finance',{op:'rates',rates:Object.fromEntries(Object.keys(rateLabels).map(k=>[k,num('rate_'+k)]))});toast('收費標準已儲存')})}
function openFinance(){finance=apiGet('/api/finance');rateFields.innerHTML=Object.entries(rateLabels).map(([k,l])=>`<label>${l}<input type="number" min="0" id="rate_${k}" value="${finance.rates?.[k]??''}"></label>`).join('');let prev=billStudent.value;billStudent.innerHTML=data.students.map(s=>`<option value="${Number(s.id)}">${esc(s.name)}｜${esc(s.grade)}</option>`).join('');if(data.students.some(s=>String(s.id)===prev))billStudent.value=prev;billMonth.value ||= localDay(new Date()).slice(0,7);loadBill();renderBills()}
function loadBill(){let b=finance?.bills.find(b=>b.sid===Number(billStudent.value)&&b.month===billMonth.value);billDays.value=b?.days??0;billDinner.value=b?.items?.['晚餐']??'';billExtra.value=b?.items['其他']??0;billDiscount.value=b?.discount??0;billPaid.value=b?.paid??0;billPreview.textContent=b?'已載入既有帳單；重新儲存會依目前收費標準重算。':''}
function billArgs(){return {op:'bill',month:billMonth.value,sid:Number(billStudent.value),days:num('billDays'),...(billDinner.value===''?{}:{dinnerTotal:num('billDinner')}),extra:num('billExtra'),discount:num('billDiscount'),paid:num('billPaid')}}
function previewBill(){safeAction(()=>{let a=billArgs(),s=data.students.find(s=>s.id===a.sid),r=finance.rates;if(!s||!r)throw Error('請先設定收費標準及學生');let t=Math.max(0,r.base+(s.english?r.english:0)+(s.math?r.math:0)+(s.foreign==='45分鐘'?r.foreign45:['1.5小時','1小時'].includes(s.foreign)?r.foreign60:0)+(a.dinnerTotal??r.dinner*a.days)+a.extra-a.discount);billPreview.textContent=`應收 ${t} 元，已繳 ${a.paid} 元，未繳 ${t-a.paid} 元`;if(a.paid>t)throw Error('已繳不得超過應收')})}
function saveBill(){safeAction(()=>{let a=billArgs();if(!confirm('確定依目前收費標準儲存／更新帳單？'))return;finance=apiPost('/api/finance',a);renderBills();toast('帳單已儲存')})}
function renderBills(){if(!finance)return;let rows=finance.bills.filter(b=>b.month===billMonth.value);let sum=k=>rows.reduce((n,b)=>n+b[k],0);billSummary.textContent=`應收 ${sum('total')} 元｜實收（當月帳單累計） ${sum('paid')} 元｜欠費 ${sum('total')-sum('paid')} 元｜欠費 ${rows.filter(b=>b.total>b.paid).length} 人`;billList.innerHTML=rows.map(b=>`<div class="fileitem"><div><strong>${esc(b.name)}｜${b.total>b.paid?'未繳清':'已繳清'}</strong><small>${esc(Object.entries(b.items).map(([k,v])=>k+' '+v).join('、'))}；減免 ${b.discount}；應收 ${b.total}；已繳 ${b.paid}；欠費 ${b.total-b.paid}</small></div><button class="danger tiny" onclick="deleteBill(${Number(b.sid)})">刪除</button></div>`).join('')||'尚無帳單';loadBill()}
function deleteBill(sid){safeAction(()=>{if(confirm('確定刪除帳單？')){finance=apiPost('/api/finance',{op:'delete',sid,month:billMonth.value});renderBills()}})}
function exportBills(){downloadStudentXlsx([['月份','學生','應收','已繳','欠費'],...finance.bills.filter(b=>b.month===billMonth.value).map(b=>[b.month,b.name,b.total,b.paid,b.total-b.paid])],'營收及學費_'+billMonth.value+'.xlsx')}
function openAccounts(){employeeList.replaceChildren();for(let name of apiGet('/api/employees')){let row=document.createElement('div');row.className='fileitem';let label=document.createElement('span');label.textContent=name;let b=document.createElement('button');b.textContent='停用／刪除';b.className='danger tiny';b.onclick=()=>safeAction(()=>{if(confirm('確定停用此帳號？')){apiPost('/api/employees',{name,delete:true});openAccounts()}});row.append(label,b);employeeList.append(row)}}
function saveEmployee(){safeAction(()=>{apiPost('/api/employees',{name:employeeName.value.trim(),password:employeePassword.value});employeePassword.value='';openAccounts();toast('帳號已儲存')})}
let who=document.createElement('button');who.className='secondary';who.textContent=(identity.boss?'老闆端':'員工端')+'｜'+identity.name+'｜切換帳號';who.onclick=lockDesk;document.querySelector('.head').append(who);let reloadBtn=document.createElement("button");reloadBtn.textContent="同步最新資料";reloadBtn.onclick=()=>{if(confirm("重新整理會清除尚未儲存的輸入，繼續？"))location.reload()};document.querySelector(".head").append(reloadBtn);
if(identity.boss){document.querySelectorAll('.bossOnly').forEach(e=>e.hidden=false);document.querySelector('[data-page="finance"]').onclick=()=>safeAction(()=>{openFinance();go('finance')});document.querySelector('[data-page="accounts"]').onclick=()=>safeAction(()=>{openAccounts();go('accounts')})}else{document.querySelectorAll('.bossOnly,#finance,#accounts').forEach(e=>e.remove())}

// V4.1 shared payment workflow; pricing remains boss-only.
let paymentRows=[];
function openPayments(){paymentRows=apiGet('/api/payments');renderRequests();payMonth.value ||= localDay(new Date()).slice(0,7);renderPayments()}
function renderPayments(){let rows=paymentRows.filter(b=>(!payMonth.value||b.month===payMonth.value)&&b.name.includes(paySearch.value)&&(payFilter.value==='all'||(payFilter.value==='due'?b.total>b.paid:b.total===b.paid)));payRows.innerHTML=rows.map(b=>{let i=paymentRows.indexOf(b);return `<div class="fileitem"><div><strong>${esc(b.name)}｜${esc(b.month)}｜${b.total>b.paid?'未繳清':'已繳清'}</strong><p>應繳 ${b.total} 元｜已繳 ${b.paid} 元｜未繳 ${b.total-b.paid} 元</p><details><summary>收款及催繳紀錄</summary>${b.history.map(h=>`<p>${esc(h.at)} ${esc(h.user)} ${esc(h.method)} ${h.amount} 元</p>`).join('')||'無逐筆紀錄（舊版累計金額仍保留）'}${b.reminders.map(h=>`<p>${esc(h.at)} ${esc(h.user)}：${esc(h.note)}</p>`).join('')}</details></div><div class="actions"><button class="secondary tiny" onclick="requestEdit(${i})">申請修改帳單</button>${b.total>b.paid?`<button class="primary tiny" onclick="receivePayment(${i})">登記收款</button><button class="secondary tiny" onclick="remindPayment(${i})">催繳紀錄</button>`:''}</div></div>`}).join('')||'尚無符合條件的帳單'}
function receivePayment(i){safeAction(()=>{let b=paymentRows[i],raw=prompt('本次收款金額（元）',String(b.total-b.paid));if(raw===null)return;let amount=Number(raw);if(!Number.isInteger(amount)||amount<=0||amount>b.total-b.paid)throw Error('金額不正確');let method=prompt('付款方式：現金、轉帳、其他','現金');if(method===null)return;if(!['現金','轉帳','其他'].includes(method))throw Error('付款方式不正確');if(!confirm('確認收款 '+amount+' 元？'))return;apiPost('/api/payments',{op:'receive',sid:b.sid,month:b.month,amount,method});openPayments();toast('收款已登記')})}
function remindPayment(i){safeAction(()=>{let b=paymentRows[i],note=prompt('輸入催繳聯絡紀錄');if(!note?.trim())return;apiPost('/api/payments',{op:'remind',sid:b.sid,month:b.month,note});openPayments();toast('紀錄已儲存')})}
document.querySelector('[data-page="payments"]').onclick=()=>safeAction(()=>{openPayments();go('payments')});

function requestEdit(i){safeAction(()=>{let b=paymentRows[i],items={};for(let [k,v] of Object.entries(b.items)){let x=prompt(k+'（元）',v);if(x===null)return;items[k]=Number(x)}let d=prompt('折扣',b.discount);if(d===null)return;let p=prompt('已繳金額',b.paid);if(p===null)return;let reason=prompt('修改原因（必填）');if(!reason?.trim())return;let total=Math.max(0,Object.values(items).reduce((a,b)=>a+b,0)-Number(d));if(!confirm('原應繳 '+b.total+' → '+total+' 元；送老闆審核？'))return;apiPost('/api/requests',{op:'submit',sid:b.sid,month:b.month,items,discount:Number(d),paid:Number(p),reason});openPayments();toast('已送審，原帳單不變')})}
function renderRequests(){let el=document.getElementById('reviewPanel');if(!el){el=document.createElement('div');el.id='reviewPanel';el.className='panel';document.getElementById('payments').append(el)}let rs=apiGet('/api/requests');el.innerHTML='<h2>帳單修改審核</h2>'+rs.slice().reverse().map(r=>`<div class="fileitem"><div><strong>${esc(r.name)} ${esc(r.month)}｜${({pending:'待審核',approved:'已核准',rejected:'已駁回'})[r.status]}</strong><p>${esc(r.user)} ${esc(r.at)}：${esc(r.reason)}</p><p>應繳 ${r.before.total} → ${r.after.total}；已繳 ${r.before.paid} → ${r.after.paid}；折扣 ${r.before.discount} → ${r.after.discount}</p><p>${Object.keys(r.after.items).map(k=>esc(k)+' '+r.before.items[k]+' → '+r.after.items[k]).join('、')}</p><p>${esc(r.note||'')}</p></div>${identity.boss&&r.status==='pending'?`<button onclick="reviewRequest('${esc(r.id)}','approve')">核准</button><button onclick="reviewRequest('${esc(r.id)}','reject')">駁回</button>`:''}</div>`).join('')}
function reviewRequest(id,op){safeAction(()=>{let note=prompt(op==='reject'?'駁回原因（必填）':'審核備註（選填）','');if(note===null)return;if(!confirm('確認審核？'))return;try{apiPost('/api/requests',{op,id,note})}catch(e){throw Error('審核失敗：帳單可能已變更，請駁回後重新申請。 '+e.message)}openPayments();toast('審核完成')})}
function active52(s){return !s.status||s.status==='在學'}
function name52(id){return data.students.find(s=>s.id===id)?.name||String(id)}
function promoteGrades(){let grades=['一年級','二年級','三年級','四年級','五年級','六年級'],group=data.students.filter(s=>active52(s)&&grades.includes(s.grade));if(!group.length||!confirm(`將 ${group.length} 位在學國小學生各升一級，六年級標記畢業？請勿重複執行。`))return;group.forEach(s=>{let i=grades.indexOf(s.grade);if(i===5)s.status='畢業';else s.grade=grades[i+1]});save()}
function manageGroups(){let v=prompt('自訂班別清單，以逗號分隔',(data.courseGroups||[]).join(','));if(v===null)return;data.courseGroups=[...new Set(v.split(',').map(x=>x.trim()).filter(Boolean))];save();renderGroups52()}
function renderGroups52(){groupOptions.replaceChildren(...(data.courseGroups||[]).map(x=>new Option(x,x)))}
function exportDinner(){downloadStudentXlsx([['日期','學生','訂餐','價格'],...data.bookings.filter(r=>r.dinner==='訂餐').map(r=>[r.date,name52(r.sid),r.dinner,r.price??'未填'])],'晚餐紀錄.xlsx')}
function dinner52(sid,month){let rows=data.bookings.filter(r=>r.sid===sid&&r.date.startsWith(month)&&r.dinner==='訂餐');if(rows.some(r=>r.price==null))throw Error('有舊晚餐未填價格，請先補登');return {days:rows.length,total:rows.reduce((n,r)=>n+r.price,0)}}
function useDinner(){safeAction(()=>{let r=dinner52(Number(billStudent.value),billMonth.value);billDays.value=r.days;billDinner.value=r.total;previewBill()})}
function batchBills(){safeAction(()=>{if(!identity.boss)return;let month=billMonth.value;if(!confirm('只建立 '+month+' 尚未有帳單的在學學生；既有帳單不覆蓋。確定？'))return;finance=apiPost('/api/finance',{op:'batch',month});renderBills();toast('批次建立完成')})}
function exportPayments(due){safeAction(()=>{let rows=apiGet('/api/payments').filter(b=>(!payMonth.value||b.month===payMonth.value)&&(!due||b.total>b.paid));downloadStudentXlsx([['月份','學生','應收','已繳','欠費'],...rows.map(b=>[b.month,b.name,b.total,b.paid,b.total-b.paid])],due?'欠費名單.xlsx':'繳費紀錄.xlsx')})}
function showAudit(){safeAction(()=>{let rows=rpc('audit_get');downloadStudentXlsx([['時間','帳號','操作','類型'],...rows.map(r=>[r.at,r.actor,r.action,r.op])],'操作歷史.xlsx')})}
renderGroups52();autoSync52.checked=localStorage.getItem('autoSync52')==='true';autoSync52.onchange=()=>localStorage.setItem('autoSync52',String(autoSync52.checked));setInterval(()=>{if(!autoSync52.checked||window.deskLocked||document.hidden||document.querySelector('.page.active')?.id!=='home')return;try{let r=rpc('data_get');if(r.revision!==revision){data=r.data;revision=r.revision;refresh();renderGroups52();toast('已同步最新資料')}}catch(e){console.warn(e.message)}},30000);

// V5.2.6 每日晚餐管理：沿用 bookings，避免重複計費。
let mealDay526='', mealDirty526=false;
function mealValid(v){return v!==''&&Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=100000000;}
function mealRender(){mealDay526=mealDate.value;let rows=data.bookings.filter(r=>r.date===mealDay526);mealRows.innerHTML=data.students.filter(s=>active52(s)||rows.some(r=>r.sid===s.id)).map(s=>{let r=rows.find(x=>x.sid===s.id);return `<tr data-sid="${Number(s.id)}"><td>${esc(s.name)}</td><td>${esc(s.grade)}</td><td><select>${optionsFor(['未確認','訂餐','不訂餐'],r?.dinner||'未確認')}</select></td><td><input type="number" min="0" step="1" value="${r?.price==null?'':Number(r.price)}" placeholder="未填"></td></tr>`}).join('');mealDirty526=false;mealStatus.textContent='';mealSummaryUpdate();renderMealMonth();}
function mealSummaryUpdate(){let rows=[...mealRows.rows].filter(r=>r.querySelector('select').value==='訂餐'),vals=rows.map(r=>r.querySelector('input').value);mealSummary.textContent=`訂餐 ${rows.length} 人｜已填金額 ${vals.filter(mealValid).reduce((n,v)=>n+Number(v),0)} 元｜未填或無效價格 ${vals.filter(v=>!mealValid(v)).length} 份`;}
function mealChanged(){mealDirty526=true;mealStatus.textContent='尚未儲存';mealSummaryUpdate();}
function changeMealDate(){if(mealDirty526&&!confirm('尚未儲存，確定切換日期？')){mealDate.value=mealDay526;return;}mealRender();}
function mealFill(){if(!mealValid(mealBulk.value))return toast('請輸入有效的非負整數餐價');for(let r of mealRows.rows)if(r.querySelector('select').value==='訂餐')r.querySelector('input').value=mealBulk.value;mealChanged();}
function mealAll(){for(let r of mealRows.rows)if(r.querySelector('select').value==='未確認')r.querySelector('select').value='訂餐';mealChanged();}
function saveMeal(){if(!mealDay526)return toast('請選擇日期');let edits=[];for(let r of mealRows.rows){let dinner=r.querySelector('select').value,raw=r.querySelector('input').value;if(dinner==='訂餐'&&!mealValid(raw))return toast('請填妥所有訂餐學生的有效餐價（免費填0）');edits.push({sid:Number(r.dataset.sid),dinner,price:dinner==='訂餐'?Number(raw):null});}try{let fresh=loadData();let list=fresh.bookings||[];for(let e of edits){let old=list.find(r=>r.sid===e.sid&&r.date===mealDay526);if(old){old.dinner=e.dinner;old.price=e.price;}else if(e.dinner!=='未確認')list.push({...e,date:mealDay526,season:'平日',status:'未回覆'});}fresh.bookings=list;cloudPost('/api/data',fresh);data=loadData();refresh();mealRender();mealStatus.textContent='已儲存並重新讀取雲端晚餐資料';toast('晚餐已儲存');}catch(e){mealStatus.textContent='儲存或確認失敗：'+e.message;}}
function mealMonthly(){let rows=data.bookings.filter(r=>r.date.startsWith(mealMonth.value)&&r.dinner==='訂餐'),m=new Map();for(let r of rows){let x=m.get(r.sid)||{sid:r.sid,count:0,total:0,missing:0};x.count++;if(r.price==null)x.missing++;else x.total+=Number(r.price);m.set(r.sid,x);}return {rows,groups:[...m.values()]};}
function renderMealMonth(){let {groups}=mealMonthly();mealMonthRows.innerHTML=groups.map(x=>`<tr><td>${esc(name52(x.sid))}</td><td>${x.count}</td><td>${x.total}</td><td>${x.missing}</td></tr>`).join('');mealMonthSummary.textContent=`共 ${groups.reduce((n,x)=>n+x.count,0)} 份｜已填 ${groups.reduce((n,x)=>n+x.total,0)} 元｜未填 ${groups.reduce((n,x)=>n+x.missing,0)} 份`;}
function mealExport(monthly){if(mealDirty526&&!confirm('尚未儲存，僅匯出已儲存資料？'))return;let {rows,groups}=mealMonthly();if(!monthly)rows=data.bookings.filter(r=>r.date===mealDay526&&r.dinner==='訂餐');let out=[['日期','學生','訂餐','價格'],...rows.map(r=>[r.date,name52(r.sid),r.dinner,r.price??'未填'])];if(monthly)out.push([],['每月統計','份數','已填餐費','未填價格'],...groups.map(x=>[name52(x.sid),x.count,x.total,x.missing]));downloadStudentXlsx(out,`晚餐_${monthly?mealMonth.value:mealDay526}.xlsx`);}
mealDate.value=localDay(new Date());mealMonth.value=mealDate.value.slice(0,7);mealRender();
const goBefore526=go;go=function(p){if(mealDirty526&&document.getElementById('meal').classList.contains('active')&&p!=='meal'){if(!confirm('晚餐尚未儲存，確定離開？'))return;mealDirty526=false;}goBefore526(p);if(p==='meal'&&!mealDirty526)mealRender();};

// V5.2.9 家長互動備註、常用事務及每日注意事項。
// 新欄位沿用原本 Supabase JSON 行政資料，不修改 SQL。
function parentCare529(student){
 const raw=student?.parentCare529;
 return {level:['互動良好','一般','需特別留意'].includes(raw?.level)?raw.level:'',note:typeof raw?.note==='string'?raw.note:''};
}
function parentCell529(s){
 const p=parentCare529(s);
 if(!p.level&&!p.note)return '<span class="muted">尚未記錄</span>';
 return '<details><summary>'+esc(p.level||'有備註')+(p.note?'・查看':'')+'</summary><div style="white-space:pre-wrap;overflow-wrap:anywhere;max-width:280px">'+esc(p.note||'尚無文字備註')+'</div></details>';
}
function workRows529(key){return Array.isArray(data[key])?data[key]:[];}
function workId529(rows){return rows.reduce((max,r)=>Number.isSafeInteger(Number(r.id))?Math.max(max,Number(r.id)):max,Date.now())+1;}
function workDay529(){return el('workDate529').value||localDay(new Date());}
function workToday529(){el('workDate529').value=localDay(new Date());changeWorkDate529();}
function workDateValid529(day){return /^\d{4}-\d{2}-\d{2}$/.test(day)&&!Number.isNaN(Date.parse(day+'T00:00:00Z'))&&new Date(day+'T00:00:00Z').toISOString().slice(0,10)===day;}
function workStamp529(){return localStamp(new Date()).replace('T',' ');}
function workActor529(){return identity.name||'';}
function workField529(id){return el(id).value.trim();}
function workRead529(key,id){return workRows529(key).find(r=>Number(r.id)===Number(id));}
function workWrite529(key,rows,message){
 const previous=data,draft={...data,[key]:rows};
 data=draft;
 try{save();}catch(e){
  // 若連重新讀取雲端都失敗，先回到操作前畫面，避免殘留未確認的變更。
  if(data===draft){data=previous;try{refresh();}catch{}}
  return false;
 }
 toast(message);return true;
}
function workButton529(action,id,label,style='secondary'){
 return Number.isSafeInteger(Number(id))?`<button class="${style} tiny" onclick="${action}(${Number(id)})">${label}</button>`:'';
}
function workMeta529(row){
 return [row.updatedBy,row.updatedAt].filter(Boolean).map(esc).join('｜');
}
function clearSop529(){
 el('sopId529').value='';el('sopCategory529').value='點名與接送';
 ['sopTitle529','sopSteps529','sopNote529'].forEach(k=>el(k).value='');
 el('sopSave529').textContent='新增常用事務';
}
function saveSop529(){
 const id=Number(workField529('sopId529')),title=workField529('sopTitle529'),category=workField529('sopCategory529'),steps=workField529('sopSteps529'),note=workField529('sopNote529');
 if(!title||(!steps&&!note))return toast('請填寫事務名稱與處理步驟或注意事項');
 if(title.length>100||steps.length>3000||note.length>3000)return toast('文字超過長度限制');
 const rows=workRows529('workSops529'),old=id?workRead529('workSops529',id):null;
 if(id&&!old)return toast('找不到要修改的事務，請重新整理');
 const record={...(old||{}),id:old?.id??workId529(rows),title,category,steps,note,updatedAt:workStamp529(),updatedBy:workActor529()};
 const next=old?rows.map(r=>r===old?record:r):[...rows,record];
 if(workWrite529('workSops529',next,'常用事務已儲存'))clearSop529();
}
function editSop529(id){
 const row=workRead529('workSops529',id);if(!row)return;
 el('sopId529').value=row.id;el('sopTitle529').value=row.title||'';el('sopCategory529').value=row.category||'其他';
 if(!el('sopCategory529').value)el('sopCategory529').value='其他';
 el('sopSteps529').value=row.steps||'';el('sopNote529').value=row.note||'';
 el('sopSave529').textContent='儲存修改';el('sopTitle529').focus();
}
function removeSop529(id){
 const row=workRead529('workSops529',id);if(!row||!confirm('確定刪除這項常用事務？已帶入每日注意事項的內容仍會保留。'))return;
 if(workWrite529('workSops529',workRows529('workSops529').filter(r=>r!==row),'常用事務已刪除')&&Number(el('sopId529').value)===id)clearSop529();
}
function renderSops529(){
 const words=workField529('sopSearch529').toLowerCase(),category=el('sopFilter529').value,all=workRows529('workSops529');
 const rows=all.filter(r=>(category==='全部'||r.category===category)&&[r.title,r.category,r.steps,r.note].join(' ').toLowerCase().includes(words));
 el('sopList529').innerHTML=rows.map(r=>`<div class="fileitem" style="align-items:flex-start"><div style="min-width:0;flex:1"><strong>${esc(r.title)}</strong><small>${esc(r.category||'其他')}</small>${r.steps?`<div style="margin-top:8px;white-space:pre-wrap;overflow-wrap:anywhere"><strong>處理步驟</strong>\n${esc(r.steps)}</div>`:''}${r.note?`<div style="margin-top:8px;white-space:pre-wrap;overflow-wrap:anywhere"><strong>注意事項</strong>\n${esc(r.note)}</div>`:''}<small>${workMeta529(r)}</small></div><div class="right" style="flex-wrap:wrap">${workButton529('copySop529',r.id,'帶入當日')}${workButton529('editSop529',r.id,'修改')}${workButton529('removeSop529',r.id,'刪除','danger')}</div></div>`).join('')||'<div class="empty">沒有符合的常用事務</div>';
}
// 可自行選擇加入範例，未自動建立任何正式紀錄。
function seedSops529(){
 const examples=[
  ['點名與接送','學生進班／請假確認','依當日名單確認進班狀況並更新點名。','預計未進班和實際未到要分開確認；尚未確認者先聯繫。'],
  ['點名與接送','放學接送確認','依接送名單確認接送安排並記錄已接走。','有異動時依班方規範確認授權接送人，不自行放行。'],
  ['課務','英文、數學及外師課提醒','查看今日課表，提醒學生準備教材及上下課。','臨時調課要同步通知相關老師並更新課表。'],
  ['餐點','晚餐訂餐與價格確認','確認當日訂餐人數，填寫各學生餐價。','先確認餐點需求及既有飲食注意事項，實際金額核對後儲存。'],
  ['收費','學費與繳費紀錄','查詢帳單、記錄實際收款與繳費方式。','帳單異動由員工送審，老闆確認後生效。'],
  ['行政文件','行政表單與文件整理','開啟行政文件頁，確認所需表單已更新。','涉及學生或家長資料的文件不公開分享。'],
  ['環境與安全','閉班交接與環境檢查','整理尚未完成的事項、記錄交班並依班方規範檢查環境。','確認學生接送狀況；重要或緊急事項依班方流程交接。']
 ];
 const rows=workRows529('workSops529');
 let id=workId529(rows)-1;
 const added=examples.filter(x=>!rows.some(r=>r.title===x[1])).map(([category,title,steps,note])=>({id:++id,category,title,steps,note,updatedAt:workStamp529(),updatedBy:workActor529()}));
 if(!added.length)return toast('範例已存在，不重複新增');
 if(confirm('加入 '+added.length+' 項未存在的常用事務範例？可自行修改。'))workWrite529('workSops529',[...rows,...added],'已加入常用事務範例');
}
function clearDailyWork529(){
 el('workId529').value='';el('workTitle529').value='';el('workNote529').value='';
 el('workPriority529').value='一般';el('workSave529').textContent='新增注意事項';
}
function changeWorkDate529(){
 const old=el('workDate529').dataset.previous||localDay(new Date());
 const day=el('workDate529').value;
 if(!workDateValid529(day)){el('workDate529').value=old;return toast('請選擇有效日期');}
 if(day!==old&&(workField529('workTitle529')||workField529('workNote529')||workField529('workId529'))){
  if(!confirm('切換日期將清空尚未儲存的每日事項，確定切換？')){el('workDate529').value=old;return;}
  clearDailyWork529();
 }
 el('workDate529').dataset.previous=day;renderDailyWork529();
}
function copySop529(id){
 const row=workRead529('workSops529',id);if(!row)return;
 if((workField529('workTitle529')||workField529('workNote529')||workField529('workId529'))&&!confirm('將常用事務帶入會取代目前尚未儲存的每日表單，確定？'))return;
 clearDailyWork529();el('workTitle529').value=row.title||'';
 el('workNote529').value=[row.steps?'處理步驟：\n'+row.steps:'',row.note?'注意事項：\n'+row.note:''].filter(Boolean).join('\n\n');
 el('workTitle529').focus();toast('已帶入 '+workDay529()+' 表單，請確認後儲存');
}
function saveDailyWork529(){
 const date=workDay529(),id=Number(workField529('workId529')),title=workField529('workTitle529'),note=workField529('workNote529'),priority=el('workPriority529').value==='重要'?'重要':'一般';
 if(!workDateValid529(date))return toast('請選擇有效日期');
 if(!title)return toast('請填寫每日注意事項名稱');
 if(title.length>100||note.length>6100)return toast('文字超過長度限制');
 const rows=workRows529('dailyWork529'),old=id?workRead529('dailyWork529',id):null;
 if(id&&(!old||old.date!==date))return toast('找不到該日期的事項，請取消修改後再試');
 const record={...(old||{}),id:old?.id??workId529(rows),date,title,note,priority,done:!!old?.done,updatedAt:workStamp529(),updatedBy:workActor529()};
 if(workWrite529('dailyWork529',old?rows.map(r=>r===old?record:r):[...rows,record],'每日注意事項已儲存'))clearDailyWork529();
}
function editDailyWork529(id){
 const row=workRead529('dailyWork529',id);if(!row||row.date!==workDay529())return;
 el('workId529').value=row.id;el('workTitle529').value=row.title||'';el('workNote529').value=row.note||'';
 el('workPriority529').value=row.priority==='重要'?'重要':'一般';el('workSave529').textContent='儲存修改';el('workTitle529').focus();
}
function toggleDailyWork529(id){
 const rows=workRows529('dailyWork529'),row=workRead529('dailyWork529',id);if(!row||row.date!==workDay529())return;
 const done=!row.done;
 workWrite529('dailyWork529',rows.map(r=>r===row?{...r,done,updatedBy:workActor529(),updatedAt:workStamp529()}:r),done?'已標記完成':'已恢復未完成');
}
function removeDailyWork529(id){
 const row=workRead529('dailyWork529',id);if(!row||row.date!==workDay529()||!confirm('確定刪除這項每日注意事項？'))return;
 if(workWrite529('dailyWork529',workRows529('dailyWork529').filter(r=>r!==row),'每日事項已刪除')&&Number(el('workId529').value)===id)clearDailyWork529();
}
function dailyRows529(day){
 return workRows529('dailyWork529').filter(r=>r.date===day).slice().sort((a,b)=>Number(!!a.done)-Number(!!b.done)||Number(b.priority==='重要')-Number(a.priority==='重要')||Number(a.id)-Number(b.id));
}
function renderDailyWork529(){
 const day=workDay529(),rows=dailyRows529(day),complete=rows.filter(r=>r.done).length,filter=el('workFilter529').value;
 el('workSummary529').textContent=`${day}｜共 ${rows.length} 項・未完成 ${rows.length-complete} 項・已完成 ${complete} 項`;
 el('workList529').innerHTML=rows.filter(r=>filter==='全部'||(filter==='已完成'?!!r.done:!r.done)).map(r=>`<div class="fileitem" style="align-items:flex-start"><div style="flex:1;min-width:0"><strong style="${r.done?'text-decoration:line-through;':''}">${esc(r.title)}</strong> <span class="pill ${r.done?'':r.priority==='重要'?'leave':'no'}">${r.done?'已完成':r.priority==='重要'?'重要・未完成':'未完成'}</span>${r.note?`<div style="margin-top:7px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(r.note)}</div>`:''}<small>${workMeta529(r)}</small></div><div class="right" style="flex-wrap:wrap">${workButton529('toggleDailyWork529',r.id,r.done?'恢復未完成':'標記完成')}${workButton529('editDailyWork529',r.id,'修改')}${workButton529('removeDailyWork529',r.id,'刪除','danger')}</div></div>`).join('')||'<div class="empty">沒有符合條件的每日注意事項</div>';
 const dates=[...new Set(workRows529('dailyWork529').map(r=>r.date).filter(workDateValid529))].sort().reverse();
 el('workHistory529').innerHTML='<option value="">快速查看有紀錄的日期</option>'+dates.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('');
}
function pickWorkHistory529(){
 const day=el('workHistory529').value;if(!day)return;
 el('workDate529').value=day;changeWorkDate529();el('workHistory529').value='';
}
function renderHomeWork529(){
 const rows=dailyRows529(localDay(new Date())),open=rows.filter(r=>!r.done);
 el('homeWorkCount529').textContent='今日 '+rows.length+' 項｜未完成 '+open.length+' 項';
 el('homeWorkList529').innerHTML=open.length?open.slice(0,5).map(r=>`<div class="fileitem"><strong>${r.priority==='重要'?'⚠️ ':''}${esc(r.title)}</strong><small>${r.priority==='重要'?'重要':'待處理'}</small></div>`).join('')+(open.length>5?`<p class="muted">另有 ${open.length-5} 項待處理</p>`:''):'<div class="empty">今日目前沒有未完成的注意事項</div>';
}
function openTodayWork529(){
 go('deskWork529');
 if(document.getElementById('deskWork529').classList.contains('active'))workToday529();
}
function renderWork529(){
 if(!el('workDate529').value){el('workDate529').value=localDay(new Date());el('workDate529').dataset.previous=el('workDate529').value;}
 renderSops529();renderDailyWork529();renderHomeWork529();
}
