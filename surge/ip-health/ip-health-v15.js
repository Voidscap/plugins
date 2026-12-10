// IP 健康面板 · Surge 版（由 Egern ip-health-widget.js v57 转换，逻辑一致，面板为文字版）
// 参数(argument): POLICY=策略组&MASK_IP=true&LABEL=IP，POLICY 留空按分流规则
const args={};($argument||'').split('&').forEach(p=>{const i=p.indexOf('=');if(i>0)args[p.slice(0,i)]=decodeURIComponent(p.slice(i+1));});
const policy=(args.POLICY||'').trim(),maskIp=(args.MASK_IP||'true')!=='false',label=(args.LABEL||'IP').trim()||'IP';
function req(method,url,opts){return new Promise(res=>{const o=Object.assign({url,timeout:((opts&&opts.timeout)||6000)/1000},opts||{});delete o.timeout;if(policy)o.policy=policy;if(opts&&opts.body)o.body=opts.body;$httpClient[method](o,(e,r,d)=>res(e?null:{status:r&&r.status,body:d||''}));});}
const get=(u,t)=>req('get',u,{timeout:t||6000});
function parseTrace(t){const o={};String(t||'').split('\n').forEach(l=>{const i=l.indexOf('=');if(i>0)o[l.slice(0,i)]=l.slice(i+1);});return o.ip?o:null;}
async function trace(u){const r=await get(u,4000);return r&&r.status>=200&&r.status<400?parseTrace(r.body):null;}
const AI=[['GPT','https://chatgpt.com/cdn-cgi/trace','openai'],['OpenAI','https://api.openai.com/cdn-cgi/trace','openai'],['Claude','https://claude.ai/cdn-cgi/trace','anthropic'],['Anthropic','https://api.anthropic.com/cdn-cgi/trace','anthropic'],['Grok','https://grok.com/cdn-cgi/trace','xai'],['Pplx','https://www.perplexity.ai/cdn-cgi/trace','perplexity'],['Poe','https://poe.com/cdn-cgi/trace','poe'],['Gemini',null,'google']];
const BLOCK={openai:['CN','HK','MO','RU','BY','IR','KP','SY','CU'],anthropic:['CN','HK','MO','RU','BY','IR','KP','SY','CU'],xai:['CN','RU','IR','KP','SY','CU'],perplexity:['CN','RU','IR','KP','SY','CU'],poe:['CN','RU','IR','KP','SY','CU'],google:['CN','RU','BY','IR','KP','SY','CU']};
const STREAM=[['Netflix','https://www.netflix.com/favicon.ico','b',['CN','RU','KP','SY']],['YouTube','https://www.youtube.com/favicon.ico','b',['CN','KP','IR','TM']],['Disney+','https://www.disneyplus.com/favicon.ico','w',['US','CA','AU','NZ','JP','KR','TW','HK','SG','MY','TH','ID','PH','MX','BR','AR','CL','CO','PE','EC','UY','PY','BO','VE','CR','PA','GT','HN','SV','NI','DO','JM','TT','GB','IE','FR','DE','IT','ES','PT','NL','BE','LU','AT','CH','NO','SE','DK','FI','IS','PL','CZ','SK','HU','RO','BG','HR','SI','GR','TR','IL','ZA']],['Prime','https://www.primevideo.com/favicon.ico','b',['CN','RU','BY','KP','IR','SY','CU']],['Max','https://www.hbomax.com/favicon.ico','w',['US','GB','DE','FR','IT','ES','NL','SE','NO','DK','FI','PL','PT','TR','JP','KR','TW','HK','SG','AU','NZ','CA','MX','BR','AR','CL','CO','IN','ID','MY','PH','TH','VN']],['Hulu','https://www.hulu.com/favicon.ico','w',['US']],['Spotify','https://open.spotify.com/favicon.ico','b',['CN','RU','BY','KP','IR','SY','CU']],['TikTok','https://www.tiktok.com/favicon.ico','b',['CN','HK','IN','AF','KP']],['Crunchy','https://www.crunchyroll.com/favicon.ico','b',['CN','RU','BY','KP'],'https://www.crunchyroll.com/cdn-cgi/trace'],['巴哈','https://ani.gamer.com.tw/favicon.ico','w',['TW'],'https://ani.gamer.com.tw/cdn-cgi/trace'],['Abema','https://abema.tv/favicon.ico','w',['JP']],['BBC','https://www.bbc.co.uk/favicon.ico','w',['GB']]];
function mask(ip){if(!maskIp||!ip)return ip||'—';const p=ip.split('.');return p.length===4?p[0]+'.***.***.'+p[3]:ip;}
(async()=>{
 try{
  const [repR,ai,ex]=await Promise.all([get('https://ipx.al/api/report/self',15000),
   Promise.all(AI.map(async s=>{if(!s[1]){const r=await get('https://ipinfo.io/json',4000);try{const j=JSON.parse(r.body);return[s[0],BLOCK.google.includes(j.country)?'✗':'?'];}catch(e){return[s[0],'?'];}}const o=await trace(s[1]);return[s[0],!o?'✗':BLOCK[s[2]].includes(o.loc)?'✗':'✓'];})),
   trace('https://www.cloudflare.com/cdn-cgi/trace')]);
  const rep=JSON.parse(repR.body);const loc=(ex&&ex.loc)||(rep.location&&rep.location.country);
  const stream=await Promise.all(STREAM.map(async s=>{const[ms,own]=await Promise.all([get(s[1]+'?_='+Math.random(),6000),s[4]?trace(s[4]):null]);const l=own?own.loc:loc;if(!ms)return[s[0],'✗'];if(!l)return[s[0],'?'];return[s[0],(s[2]==='b'?!s[3].includes(l):s[3].includes(l))?'✓':'✗'];}));
  const h=rep.health||{},cc=(rep.location&&rep.location.country)||'',city=(rep.location&&rep.location.city)||'';
  const type={hosting:'机房/云',residential:'家宽',mobile:'移动',corporate:'企业'}[(rep.type&&rep.type.verdict)]||'未知类型';
  const nat={native:'原生',broadcast:'广播'}[(rep.native&&rep.native.verdict)]||'';
  const aiOk=ai.filter(x=>x[1]!=='✗').length,stOk=stream.filter(x=>x[1]==='✓').length;
  const dot=x=>x==='✓'?'🟢':x==='?'?'🟡':'🔴';
  const vw=t=>[...t].reduce((a,c)=>a+('iljtfI.,:;|'.includes(c)?0.45:'mwMW'.includes(c)?1.35:c.codePointAt(0)>0x2e7f?1.7:0.85),0);
  const cell=x=>{const t=dot(x[1])+' '+x[0].replace('Anthropic','Anthro')+' '+(x[1]==='✓'?'可用':x[1]==='?'?'受限':'不可用');return t+'\u00a0'.repeat(Math.max(2,Math.round((15.5-vw(t))/0.45)));};
  const rows=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push(cell(a[i])+(a[i+1]?cell(a[i+1]):''));return r;};
  const lines=[cc+(city?' · '+city:'')+' · '+h.score+'分 '+(h.grade||''),mask(rep.ip)+' · '+(rep.asn?'AS'+rep.asn:'')+' · '+nat+'/'+type,'🤖 AI '+aiOk+'/8                🎬 流媒体 '+stOk+'/12'].concat(rows(ai)).concat(rows(stream));
  $done({title:'IP 健康',content:lines.join('\n'),icon:'shield.checkered','icon-color':'#34C759'});
 }catch(e){$done({title:'IP 健康',content:'加载失败：'+e,icon:'exclamationmark.triangle.fill','icon-color':'#FF9500'});}
})();
