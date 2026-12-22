"use strict";
const TW={TSA:"台北松山",TPE:"桃園",RMQ:"台中",CYI:"嘉義",TNN:"台南",KHH:"高雄",HUN:"花蓮",TTT:"台東",MZG:"澎湖",KNH:"金門",LZN:"南竿",MFK:"北竿",GNI:"綠島",KYD:"蘭嶼",CMJ:"七美",WOT:"望安"};
const WORLD={NRT:"東京成田",HND:"東京羽田",KIX:"大阪關西",NGO:"名古屋",FUK:"福岡",OKA:"沖繩",CTS:"札幌新千歲",SDJ:"仙台",ICN:"首爾仁川",GMP:"首爾金浦",PUS:"釜山",HKG:"香港",MFM:"澳門",XMN:"廈門",PVG:"上海浦東",SHA:"上海虹橋",PEK:"北京首都",CAN:"廣州",BKK:"曼谷蘇凡納布",DMK:"曼谷廊曼",CNX:"清邁",SIN:"新加坡",KUL:"吉隆坡",PEN:"檳城",SGN:"胡志明市",HAN:"河內",DAD:"峴港",MNL:"馬尼拉",CEB:"宿霧",DPS:"峇里島",CGK:"雅加達",SYD:"雪梨",MEL:"墨爾本",BNE:"布里斯本",AKL:"奧克蘭",SFO:"舊金山",LAX:"洛杉磯",SEA:"西雅圖",JFK:"紐約甘迺迪",YVR:"溫哥華",YYZ:"多倫多",LHR:"倫敦希斯洛",CDG:"巴黎戴高樂",AMS:"阿姆斯特丹",FRA:"法蘭克福",FCO:"羅馬",VIE:"維也納",IST:"伊斯坦堡",DXB:"杜拜"};
const scheduleURL={dom:"https://www.caa.gov.tw/RegularFlight.aspx?a=268&lang=1",intl:"https://www.caa.gov.tw/RegularForeignFlight.aspx?a=269&lang=1"};
const known={...TW,...WORLD}, alternates={NRT:"HND",HND:"NRT",BKK:"DMK",DMK:"BKK",ICN:"GMP",GMP:"ICN",TPE:"TSA",TSA:"TPE",PVG:"SHA",SHA:"PVG"};
const fmt=(x)=>new Intl.NumberFormat("zh-TW",{style:"currency",currency:"TWD",maximumFractionDigits:0}).format(x);
const el=(id)=>document.getElementById(id);
const rows=typeof AIRPORT_ROWS!=="undefined"?AIRPORT_ROWS:typeof module!=="undefined"?require("./airports-data.js"):[];
const translate=new Intl.DisplayNames(["zh-TW"],{type:"region",fallback:"none"});
const translateEN=new Intl.DisplayNames(["en"],{type:"region",fallback:"none"});
const index=new Map(), regions=new Map(), allByCode=new Map(rows.map(r=>[r[0],r]));
const normalize=(v)=>v.normalize("NFKC").normalize("NFD").replace(/\p{M}/gu,"").normalize("NFC").replaceAll("臺","台").trim().toLowerCase().replace(/[\s.,'’-]+/g,"");
const alias={
 松山:"TSA",松山機場:"TSA",台北松山機場:"TSA",台北:"TSA",桃園機場:"TPE",桃園國際機場:"TPE",台灣桃園:"TPE",清泉崗:"RMQ",台中國際機場:"RMQ",小港:"KHH",高雄小港:"KHH",馬公:"MZG",馬祖:"LZN",豐年:"TTT",
 比利時:"BRU",布魯塞爾:"BRU",布魯塞爾機場:"BRU",布鲁塞尔:"BRU",布魯塞爾南:"CRL",沙勒羅瓦:"CRL",安特衛普:"ANR",日本:"NRT",東京:"NRT",成田:"NRT",羽田:"HND",大阪:"KIX",關西:"KIX",北海道:"CTS",札幌:"CTS",韓國:"ICN",首爾:"ICN",仁川:"ICN",金浦:"GMP",南韓:"ICN",南韩:"ICN",泰國:"BKK",曼谷:"BKK",廊曼:"DMK",馬來西亞:"KUL",越南:"SGN",菲律賓:"MNL",印尼:"CGK",新加坡:"SIN",
 法國:"CDG",巴黎:"CDG",奧利:"ORY",英國:"LHR",倫敦:"LHR",希斯洛:"LHR",蓋威克:"LGW",德國:"FRA",法蘭克福:"FRA",慕尼黑:"MUC",荷蘭:"AMS",瑞士:"ZRH",蘇黎世:"ZRH",義大利:"FCO",意大利:"FCO",羅馬:"FCO",米蘭:"MXP",西班牙:"MAD",馬德里:"MAD",巴塞隆納:"BCN",葡萄牙:"LIS",里斯本:"LIS",奧地利:"VIE",捷克:"PRG",布拉格:"PRG",希臘:"ATH",雅典:"ATH",土耳其:"IST",丹麥:"CPH",芬蘭:"HEL",瑞典:"ARN",挪威:"OSL",愛爾蘭:"DUB",
 美國:"LAX",洛杉磯:"LAX",紐約:"JFK",芝加哥:"ORD",波士頓:"BOS",拉斯維加斯:"LAS",加拿大:"YVR",澳洲:"SYD",澳大利亞:"SYD",紐西蘭:"AKL",澳門機場:"MFM",香港機場:"HKG",廈門高崎:"XMN",北京:"PEK",上海:"PVG",中國:"PVG",中國大陸:"PVG",阿聯酋:"DXB",阿拉伯聯合大公國:"DXB",卡達:"DOH"
};
const extraLabels={BRU:"比利時布魯塞爾",CRL:"比利時沙勒羅瓦",ANR:"安特衛普",ORY:"巴黎奧利",LGW:"倫敦蓋威克",MUC:"慕尼黑",ZRH:"蘇黎世",MXP:"米蘭馬爾彭薩",MAD:"馬德里",BCN:"巴塞隆納",LIS:"里斯本",PRG:"布拉格",ATH:"雅典",CPH:"哥本哈根",HEL:"赫爾辛基",ARN:"斯德哥爾摩",OSL:"奧斯陸",DUB:"都柏林",ORD:"芝加哥歐海爾",BOS:"波士頓",LAS:"拉斯維加斯",DOH:"杜哈"};
Object.assign(known,extraLabels);
const preferred={BE:"BRU",JP:"NRT",KR:"ICN",GB:"LHR",FR:"CDG",DE:"FRA",NL:"AMS",IT:"FCO",ES:"MAD",PT:"LIS",US:"LAX",CA:"YVR",AU:"SYD",NZ:"AKL",TH:"BKK",VN:"SGN",MY:"KUL",CN:"PVG",PH:"MNL",ID:"CGK",TW:"TPE",AE:"DXB",BR:"GRU",MX:"MEX",IN:"DEL",ZA:"JNB",EG:"CAI",SA:"RUH",IL:"TLV",PK:"ISB",BD:"DAC",NP:"KTM",LK:"CMB",KH:"KTI"};
const add=(m,k,v)=>{if(!k)return;if(!m.has(k))m.set(k,[]);if(!m.get(k).includes(v))m.get(k).push(v);};
for(const [c,n,city,country] of rows){add(index,normalize(n),c);add(index,normalize(city),c);add(regions,country,c);}
for(const [c,n] of Object.entries(known))add(index,normalize(n),c);
const countryNames=new Map();
for(const k of regions.keys())for(const name of [translate.of(k),translateEN.of(k)])if(name)countryNames.set(normalize(name),k);
for(const [name,k] of Object.entries({比利時:"BE",比利时:"BE",南韓:"KR",韓國:"KR",英国:"GB",英國:"GB",澳洲:"AU",中國大陸:"CN",中國:"CN",荷蘭:"NL",荷兰:"NL",台灣:"TW",美國:"US",美国:"US",泰國:"TH",法国:"FR"}))countryNames.set(normalize(name),k);
const placeAlias=new Map(Object.entries(alias).map(([k,v])=>[normalize(k),v]));
const domesticCodes=new Set(Object.keys(TW).filter(k=>k!=="TPE"));
const isTaiwan=(c)=>Object.hasOwn(TW,c)||allByCode.get(c)?.[3]==="TW";
const validityCode=/^[A-Z]{3}$/;
const label=(c)=> (known[c]||allByCode.get(c)?.[2]||allByCode.get(c)?.[1])? (known[c]||allByCode.get(c)?.[2]||allByCode.get(c)?.[1])+" "+c:c;
const airportLabel=(c)=>known[c]?label(c):allByCode.has(c)?allByCode.get(c)[1]+" "+c:c;
function matchPlace(value,mode="intl"){
 const original=value.trim().normalize("NFKC"), key=normalize(original);
 const full=original.toUpperCase(), tail=full.match(/\b([A-Z]{3})$/);
 if(validityCode.test(full)&&(allByCode.has(full)||Object.hasOwn(known,full)))return {c:full,alts:[]};
 if(tail&&(normalize(label(tail[1]))===key||normalize(airportLabel(tail[1]))===key))return {c:tail[1],alts:[]};
 const explicit=placeAlias.get(key);
 if(key==="台北")return mode==="dom"?{c:"TSA",alts:[]}:{c:"TPE",alts:["TSA"]};
 const country=countryNames.get(key);
 if(country){
  let matches=(regions.get(country)||[]).filter(c=>mode!=="dom"||domesticCodes.has(c));
  if(matches.length){const first=[preferred[country],explicit].find(c=>matches.includes(c));if(first)matches=[first,...matches.filter(c=>c!==first)];
   return {c:matches[0],alts:matches.slice(1,7),country:true};
  }
 }
 if(explicit)return {c:explicit,alts:[]};
 const found=index.get(key);
 if(found?.length){const same=found.filter(c=>mode!=="dom"||domesticCodes.has(c));const result=same.length?same:found;return {c:result[0],alts:result.slice(1,7)};}
 return {c:validityCode.test(full)?full:"",alts:[]};
}
const offset=(date,n)=>{const d=new Date(date+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const tzToday=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const code=(input)=>matchPlace(input).c;
function links({from,to,d,r,p}){
 const google=new URL("https://www.google.com/travel/flights");
 const q="Flights to "+to+" from "+from+" on "+d+(r?" through "+r:" one way")+(p>1?" for "+p+" adults":"");
 google.search=new URLSearchParams({hl:"zh-TW",curr:"TWD",q}).toString();
 const dated=[d,r].filter(Boolean).map(x=>x.slice(2).replaceAll("-","")).join("/");
 const sky=new URL("https://www.skyscanner.com.tw/transport/flights/"+from.toLowerCase()+"/"+to.toLowerCase()+"/"+dated+"/");
 sky.search=new URLSearchParams({adultsv2:p,cabinclass:"economy",rtn:r?"1":"0"}).toString();
 const kayak=new URL("https://www.kayak.com.tw/flights/"+from+"-"+to+"/"+d+(r?"/"+r:"")+"/"+p+"adults");
 kayak.searchParams.set("sort","price_a");
 return {google:google.href,sky:sky.href,kayak:kayak.href};
}
function shifts({d,r},today){return [-2,-1,0,1,2].map(n=>({n,d:offset(d,n),r:r?offset(r,n):""})).filter(x=>x.d>=today);}
function valid({from,to,d,r},mode,today){return !from||!to?"找不到這個地名。請試城市、機場全名，或從下拉清單選。":from===to?"出發地與目的地不能相同。":mode==="dom"&&(!domesticCodes.has(from)||!domesticCodes.has(to))?"國內線請選台灣國內航點；台北國內線請用松山 TSA。":mode==="intl"&&isTaiwan(from)&&isTaiwan(to)?"兩端都是台灣航點，請切換到「台灣國內線」。":!d||d<today?"去程不能早於今天。":r&&r<d?"回程不能早於去程。":"";}
function sorted(a){return a.slice().sort((x,y)=>x.total-y.total);}
if(typeof module!=="undefined")module.exports={links,offset,shifts,valid,sorted,code,matchPlace,isTaiwan,airportLabel};
if(typeof document!=="undefined"){
 let mode="intl",today=tzToday(), selected=null;
 let quotes=[];try{const rows=JSON.parse(localStorage.getItem("lowfare:v1")||"[]");if(Array.isArray(rows)) quotes=rows.filter(x=>x&&typeof x.name==="string"&&Number.isFinite(x.total));}catch{}
 function save(){try{localStorage.setItem("lowfare:v1",JSON.stringify(quotes));}catch{}}
 function node(tag,txt,cls){const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e;}
 function anchor(txt,url){const a=node("a",txt);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;}
 function applyRoute(a,b){el("origin").value=label(a);el("destination").value=label(b);clearErr();showMatches();}
 function showMatches(active){
  for(const id of ["origin","destination"]){
   const match=matchPlace(el(id).value,mode);
   el(id+"-match").textContent=match.c?"帶入："+airportLabel(match.c)+(match.country?"（可比較其他機場）":""):"";
  }
  if(active){
   const key=normalize(active.value), sel=matchPlace(active.value,mode);
   const base=mode==="dom"?[...domesticCodes]:Object.keys(known);
   const dynamic=key.length>=2?rows.filter(([c,n,city])=>normalize(n).includes(key)||normalize(city).includes(key)||c.toLowerCase().startsWith(key)).filter(([c])=>mode!=="dom"||domesticCodes.has(c)).slice(0,15).map(([c])=>c):[];
   const opts=[...new Set([sel.c,...sel.alts,...dynamic,...base])].filter(Boolean);
   el("airports").replaceChildren(...opts.map(c=>{const o=document.createElement("option");o.value=airportLabel(c);return o;}));
  }
 }
 function option(a,b){const k=node("button",known[a]+" → "+known[b],"chip");k.type="button";k.onclick=()=>applyRoute(a,b);return k;}
 function clearErr(){el("destination").setCustomValidity("");}
 function setMode(next,keep=false){
   mode=next;selected=null;el("results").hidden=true;clearErr();
   el("international").setAttribute("aria-pressed",mode==="intl");el("domestic").setAttribute("aria-pressed",mode==="dom");
   const data=mode==="dom"?Object.keys(TW).filter(k=>k!=="TPE"):Object.keys(known);
   el("airports").replaceChildren(...data.map(c=>{const o=document.createElement("option");o.value=label(c);return o;}));
   const presets=mode==="dom"?[["RMQ","MZG"],["TSA","KNH"],["TSA","LZN"],["TTT","KYD"]]:[["TPE","NRT"],["RMQ","KIX"],["KHH","ICN"],["TPE","BKK"]];
   if(!keep)applyRoute(...presets[0]);else showMatches();el("shortcuts").replaceChildren(...presets.map(x=>option(...x)));
   el("hint").textContent=mode==="dom"?"國內線以航空公司官網為主。若比價平台沒列出航班，不等於沒有機位。":"直接輸入城市、國家或機場，例如「桃園」「比利時」。會先帶入一個機場；可到結果比較其他機場。";
 }
 function updateReturn(){
   const on=el("trip").value==="round";
   el("return-label").hidden=!on;el("return").disabled=!on;el("return").required=on;
   el("return").min=el("depart").value||today;
 }
 function card(title,detail,url){const e=node("article",null,"card");e.append(anchor(title,url),node("p",detail,"detail"));return e;}
 function section(target,title,desc,items){
   const e=el(target);e.replaceChildren();if(!items.length)return;
   const group=node("div",null,"rowlinks");group.append(...items);e.append(node("h3",title),node("p",desc,"note"),group);
 }
 function render(s){
   const l=links(s);selected=s;el("results").hidden=false;
   el("route").textContent=airportLabel(s.from)+" → "+airportLabel(s.to)+"｜"+s.d+(s.r?" 至 "+s.r:"（單程）")+"｜成人 "+s.p+" 位";
   const cards=mode==="dom"?[
    card("立榮航空","官網另選航點、日期及人數。","https://www.uniair.com.tw/RWD/index.aspx?Language=zh-tw"),
    card("華信航空","官網另選航點、日期及人數。","https://www.mandarin-airlines.com/"),
    ...([s.from,s.to].some(x=>["GNI","KYD","CMJ","WOT"].includes(x))?[card("德安航空","查離島航點與訂位。","https://www.dailyair.tw/Dailyair/Page/OrderService/")]:[]),
    card("民航局國內航線票價表","公告票價供對照，不是即時售價或機位。","https://www.caa.gov.tw/Article.aspx?a=1400&lang=1")
   ]:[
    card("Skyscanner","依機場、日期與成人人數查票。",l.sky),
    card("KAYAK","依日期查票，連結優先按價格排序。",l.kayak),
    card("Google 航班","用日期網格找便宜日；確認開啟後的日期及人數。",l.google)
   ];
   cards.push(card(mode==="dom"?"民航局國內線班表":"民航局國際及兩岸班表","開啟官方查詢，另選航線或日期。班表不含票價。",scheduleURL[mode]));
   el("providers").replaceChildren(...cards);
   const alts=mode==="intl"?[
    ...new Set(s.fromAlts||[]),alternates[s.from]
   ].filter(Boolean).map(from=>({...s,from})).concat([...new Set([...(s.toAlts||[]),alternates[s.to]])].filter(Boolean).map(to=>({...s,to}))):[];
   const distinct=alts.filter((x,i,a)=>x.from!==x.to&&a.findIndex(y=>y.from===x.from&&y.to===x.to)===i);
   section("nearby","換個機場比比看","不同機場可能不在同一城市；訂票前確認位置、轉機與接駁費。",distinct.map(x=>anchor(airportLabel(x.from)+" → "+airportLabel(x.to),links(x).sky)));
   const ds=s.flex?shifts(s,today):[];
   section("dates","前後各 2 天","整趟一起移動，保留原本旅遊天數；沒有假設哪一天最便宜。"+(mode==="dom"?" 國內熱門航線仍建議用官網核對。":""),ds.map(x=>anchor(x.d.slice(5)+(x.r?" ～ "+x.r.slice(5):"")+(x.n===0?"（原日期）":""),links({...s,...x}).sky)));
 }
 el("international").onclick=()=>setMode("intl");el("domestic").onclick=()=>setMode("dom");
 el("swap").onclick=()=>{const a=el("origin"),b=el("destination");[a.value,b.value]=[b.value,a.value];clearErr();showMatches();};
 el("trip").onchange=updateReturn;
 el("depart").onchange=()=>{if(el("return").value<el("depart").value)el("return").value=el("depart").value;updateReturn();clearErr();};
 el("search-form").addEventListener("input",clearErr);
 for(const id of ["origin","destination"])el(id).addEventListener("input",e=>showMatches(e.target));
 el("search-form").onsubmit=e=>{
   e.preventDefault();
   const vals=[el("origin").value,el("destination").value];
   const initial=vals.map(v=>matchPlace(v,mode));
   const detected=initial.every(x=>x.c&&isTaiwan(x.c))?"dom":"intl";
   const [from,to]=vals.map(v=>matchPlace(v,detected));
   if(from.c&&to.c&&detected!==mode)setMode(detected,true);
   const s={from:from.c,to:to.c,fromAlts:from.alts,toAlts:to.alts,d:el("depart").value,r:el("trip").value==="round"?el("return").value:"",p:+el("adult").value,flex:el("flex").checked};
   const err=valid(s,mode,today);if(err){el("destination").setCustomValidity(err);el("destination").reportValidity();return;}
   render(s);el("results-title").focus();
 };
 function listQuotes(){
   el("empty").textContent=quotes.length?quotes.length+" 筆自行輸入的報價，按含加購與費用的總價排列。":"還沒加入報價。資料只存在這個瀏覽器，不用填帳號或旅客資料。";
   el("clear").hidden=!quotes.length;
   const all=sorted(quotes); const cohort=all[0]?.route; const comparable=!!cohort && all.every(x=>x.route===cohort);
   el("quotes").replaceChildren(...all.map((x,i)=>{
    const li=node("li");const body=node("div");body.append(node("strong",x.name),node("div",[x.route,"票價 "+fmt(x.fare),"加購 "+fmt(x.extras),"其他 "+fmt(x.fees)].filter(Boolean).join("｜"),"detail"));
    const total=node("strong",(i===0&&quotes.length>1&&comparable?"最低已記錄 ":"")+fmt(x.total),"price");
    const del=node("button","移除","ghost");del.type="button";del.setAttribute("aria-label","移除 "+x.name);del.onclick=()=>{quotes=quotes.filter(a=>a!==x);save();listQuotes();};
    li.append(body,total,del);return li;
   }));
 }
 el("quote-form").onsubmit=e=>{
   e.preventDefault();const name=el("source").value.trim();if(!name){el("source").focus();return;}
   const fare=+el("fare").value,extras=+el("extras").value,fees=+el("fees").value;
   quotes.push({name,fare,extras,fees,total:fare+extras+fees,route:selected?selected.from+"–"+selected.to+" "+selected.d+(selected.r?"～"+selected.r:"")+"｜"+selected.p+" 人":""});save();listQuotes();e.target.reset();el("source").focus();
 };
 el("clear").onclick=()=>{if(confirm("清空此瀏覽器儲存的所有報價？")){quotes=[];save();listQuotes();}};
 el("depart").min=today;el("depart").value=offset(today,30);el("return").value=offset(today,33);
 updateReturn();setMode("intl");listQuotes();
}
