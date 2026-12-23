// Supabase REST adapter: preserves the V4.2 UI API contract.
const cfg=window.DESK_CONFIG, sessionKey='desk-v5-session';
let session=JSON.parse(sessionStorage.getItem(sessionKey)||'null'), revision, billCache=[];
function authCall(path,body,token,method){return http('/auth/v1/'+path,body,token,method)}
function http(path,body,token,method='POST'){
 let x=new XMLHttpRequest();x.open(method,cfg.url.replace(/\/$/,'')+path,false);x.setRequestHeader('apikey',cfg.key);if(token)x.setRequestHeader('Authorization','Bearer '+token);x.setRequestHeader('Content-Type','application/json');x.send(JSON.stringify(body));let r;try{r=JSON.parse(x.responseText)}catch{r={}}if(x.status<200||x.status>=300)throw Error(r.message||r.msg||r.error_description||'連線失敗 '+x.status);return r;
}
function storeSession(s){session=s;sessionStorage.setItem(sessionKey,JSON.stringify(s))}
function token(){if(!session)throw Error('請先登入');if((session.expires_at||0)<Date.now()/1000+60){try{storeSession(authCall('token?grant_type=refresh_token',{refresh_token:session.refresh_token}))}catch(e){sessionStorage.removeItem(sessionKey);location.replace('index.html');throw e}}return session.access_token}
function rpc(action,v={}){return http('/rest/v1/rpc/desk_api',{action,v},token())}
function cloudGet(path){let a=path.split('/').pop();if(a==='data'){let r=rpc('data_get');revision=r.revision;return r.data}let r=rpc(['finance','payments','requests'].includes(a)?a+'_get':a);if(a==='finance')billCache=r.bills;if(a==='payments')billCache=r;return r}
function cloudPost(path,v){let a=path.split('/').pop();if(a==='data'){let r=rpc('data',{data:v,revision});revision=r.revision;return r}if(a==='lock'){try{authCall('logout?scope=local',{},token())}finally{sessionStorage.removeItem(sessionKey);location.replace('index.html')}return {}}if(a==='password'){authCall('token?grant_type=password',{email:session.user.email,password:v.old});return authCall('user',{password:v.password},token(),'PUT')}if(a==='backup'){let r=rpc('backup');download(JSON.stringify(r,null,2),'完整雲端備份.json','application/json');return r}if(a==='employees')throw Error('請在 Supabase Authentication 管理帳號，詳見架設教學');if((a==='finance'&&['bill','delete'].includes(v.op))||(a==='requests'&&v.op==='submit'))v.expected=billCache.find(b=>b.sid===v.sid&&b.month===v.month)||null;let r=rpc(a,v);if(a==='finance')billCache=r.bills;return r}
