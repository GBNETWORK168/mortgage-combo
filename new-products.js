/* 新投資型壽險版：把原頁的「月配基金」換成四張新投資型壽險（真鑫富／真吉富）試算 */
(function(root){
'use strict';
var COI={1:{30:0.55,40:1.27,50:2.89,60:6.22,70:15.42,80:37.65},2:{30:0.26,40:0.55,50:1.19,60:2.77,70:8.1,80:23.99}};
function coiRate(g,a){var T=COI[g];if(a>80)return null;var flag=a<30;if(a<30)a=30;if(T[a]!=null)return {r:T[a],est:flag};
 var lo=Math.floor(a/10)*10,hi=lo+10,f=(a-lo)/10;return {r:T[lo]*Math.pow(T[hi]/T[lo],f),est:true};}
var PRODUCTS={
 UOS:{code:'UOS',name:'真鑫富變額壽險',cur:'台幣',fx:false,proj:false,admin:0,surr:[0.02,0.01],status:'正式說明書'},
 UOT:{code:'UOT',name:'外幣計價真鑫富變額壽險',cur:'美元／澳幣／歐元／日圓（本頁以美元換算）',fx:true,proj:false,admin:0,surr:[0.02,0.01],status:'正式DM'},
 UOV:{code:'UOV',name:'外幣計價真吉富變額壽險',cur:'美元／澳幣／歐元／日圓（本頁以美元換算）',fx:true,proj:true,admin:100,surr:[0.01],status:'課程草案'},
 UOU:{code:'UOUA/UOUB',name:'真吉富變額壽險',cur:'台幣',fx:false,proj:true,admin:100,surr:[0.01],status:'課程草案'}
};
var ORDER=['UOS','UOT','UOV','UOU'];
function feeRate(p,P,fx){if(p.proj)return 0.015;
 if(p.fx){var u=P/fx;return u<66600?0.05:u<166600?0.04:u<333300?0.03:0.02;}
 return P<2e6?0.05:P<5e6?0.04:P<1e7?0.03:0.02;}
function minMult(age,type,fee){var a=type==='A';
 if(age<=30)return a?1.9:0.9;if(age<=40)return a?1.6:0.6;if(age<=50)return a?1.4:0.4;if(age<=60)return a?1.2:0.2;if(age<=64)return a?1.1:0.1;
 if(age<=70)return (a?1.1:0.1)*(1-fee);return (a?1.02:0.02)*(1-fee);}
function maxMult(age,type){if(age>64)return null;return type==='A'?2:1;}
/* 單一商品試算：淨值假設不變（與原頁「基金本金假設不變」相同），配息＝帳戶價值×年化配息率÷12 */
function simulate(key,o){
 var p=PRODUCTS[key],P=o.fund,fee=feeRate(p,P,o.fx),net=P*(1-fee),type=o.type,age=o.age;
 var mm=minMult(age,type,fee),mx=maxMult(age,type),mult=(o.sa==='max'&&mx)?mx:mm,B=P*mult;
 B=age<=64?Math.ceil(B):Math.round(B);
 var admin=(p.admin&&!o.enotice)?p.admin:0,AV=net,rows=[],estCOI=false,lastAge=Math.min(80,age+o.years-1);
 for(var t=1;age+t-1<=lastAge;t++){var a=age+t-1,cr=coiRate(o.g,a);if(cr.est)estCOI=true;var coiY=0,payY=0,admY=0,first=0;
  for(var m=0;m<12;m++){var nar=type==='A'?Math.max(0,B-AV):B,c=nar*cr.r/1e4;coiY+=c;admY+=admin;AV-=c+admin;if(AV<0)AV=0;var d=AV*o.yl/12;payY+=d;if(t===1&&m===0)first=d;}
  var death=type==='A'?Math.max(B,AV):B+AV,sr=p.surr[t-1]||0;
  rows.push({t:t,age:a,coi:coiY,adm:admY,pay:payY,AV:AV,death:death,surrender:AV*(1-sr),sr:sr,rate:cr.r,first:first});}
 var r0=rows[0]||{};
 return {key:key,p:p,P:P,fee:fee,feeAmt:P*fee,net:net,B:B,mult:mult,type:type,admin:admin,rows:rows,first:r0.first,
  coi1m:r0.coi/12,adm1m:r0.adm/12,estCOI:estCOI,truncated:age+o.years-1>80};}
function mortgage(P,r,yrs,grace){var i=r/100/12,n=(yrs-grace)*12,pmt=i?P*i/(1-Math.pow(1+i,-n)):P/n;
 var io=P*i,bal=function(y){var m=y*12-grace*12;if(m<=0)return P;if(m>=n)return 0;return i?P*Math.pow(1+i,m)-pmt*(Math.pow(1+i,m)-1)/i:P-pmt*m;};return {pmt:pmt,io:io,bal:bal};}
/* 保障端（紅運優，10年期第1年後減額繳清），與原頁完全相同算法 */
function pfnc(g,age,budget,fx){
 if(typeof quote!=='function'||budget<=0)return {ok:false,why:budget<=0?'本次全部放入新商品，未配置紅運優':'保障端程式未載入'};
 var TERM=10,SC=2,M1=Object.keys(M.js_meth)[0],M2='金融機構轉帳',ar=M.terms[TERM];
 if(!(age>=ar[0]&&age<=ar[1]))return {ok:false,why:'紅運優 10年期投保年齡為 '+ar[0]+'~'+ar[1]+' 歲，本例不配置'};
 var best=null;for(var S=0.5;S<=60.0001;S=Math.round((S+0.1)*10)/10){var q=quote(g,age,TERM,S,SC,M1,M2);if(q&&q.p1*fx<=budget)best={S:S,q:q};}
 if(!best)return {ok:false,why:'紅運優預算不足最低保額'};
 var key=ENG.key(M,g,age,TERM),R=RPU_project(key,best.S,TERM,SC,best.q.p1,best.q.p2,1,best.q.rows.length,age);
 var cs=0;R.rows.forEach(function(r){cs+=r.surv;r.cs=cs;});
 return {ok:true,S:best.S,p1:best.q.p1,Sp:R.Sp,rows:R.rows};}
function compute(i){
 var mg=mortgage(i.loan,i.rate,i.yrs,i.grace),fund=i.loan*i.ratio,budget=i.loan-fund,dist=fund*i.yl/12;
 var o={fund:fund,fx:i.fx,type:i.type,age:i.age,g:i.g,yl:i.yl,sa:i.sa,enotice:i.enotice,years:i.yrs};
 var sims={};ORDER.forEach(function(k){sims[k]=simulate(k,o);});
 var pf=pfnc(i.g,i.age,budget,i.fx);
 return {i:i,mg:mg,fund:fund,budget:budget,dist:dist,sims:sims,pf:pf,pay1:i.grace?mg.io:mg.pmt};}
root.NP={PRODUCTS:PRODUCTS,ORDER:ORDER,compute:compute,simulate:simulate,coiRate:coiRate,feeRate:feeRate,minMult:minMult};
})(typeof window!=='undefined'?window:globalThis);

if(typeof document!=='undefined')(function(){
var $=function(id){return document.getElementById(id);},f0=function(n){return Math.round(n).toLocaleString('en-US');};
var twd=function(n){return 'NT$'+f0(n);},usd=function(n){return 'US$'+f0(n);},wan=function(n){return (n/1e4).toLocaleString('en-US',{maximumFractionDigits:1})+'萬';};
var pct=function(x,d){return (x*100).toFixed(d==null?1:d)+'%';};
function kv(a,b){return '<div class="kv"><span>'+a+'</span><span>'+b+'</span></div>';}
function sd(d){return '<span class="'+(d>=0?'pos':'neg')+'">'+(d>=0?'每月多出 ':'每月不足 ')+twd(Math.abs(d))+'</span>';}
function read(){return {loan:+$('loan').value,rate:+$('rate').value,yrs:+$('yrs').value,grace:+$('grace').value,ratio:+$('ratio').value/100,
 yl:+$('yield').value/100,g:+$('g').value,age:Math.round(+$('age').value),fx:+$('fx').value,prod:$('prod').value,type:$('type').value,sa:$('sa').value,enotice:$('en').checked};}
function run(){var i=read();$('msg').textContent='';
 if(!(i.age>=15&&i.age<=80)){$('msg').textContent='本頁只試算 15～80 歲（未滿 15 歲保額規則不同）';return;}
 if(i.loan*i.ratio<2e5){$('msg').textContent='新商品最低保費 20 萬元，請提高放入新商品的比例';return;}
 if(i.loan*i.ratio>6e7){$('msg').textContent='新商品最高保費 6,000 萬元';return;}
 var R=NP.compute(i),s=R.sims[i.prod],p=s.p,mg=R.mg;
 // 四張比較表
 var h='<tr><td>原頁做法<br><small>月配基金（未計任何費用）</small></td><td>0</td><td>'+twd(R.fund)+'</td><td>'+twd(R.dist)+'</td><td>—</td><td>—</td><td>'+sd(R.dist-mg.pmt)+'</td><td>'+twd(R.fund)+'<br><small>基金本金</small></td><td>'+twd(R.fund)+'</td><td>—</td></tr>';
 NP.ORDER.forEach(function(k){var x=R.sims[k],r1=x.rows[0];
  h+='<tr class="'+(k===i.prod?'on':'')+'"><td>'+x.p.name+'<br><small>'+x.p.code+'・'+(x.p.fx?'外幣':'台幣')+'・'+x.p.status+'</small></td><td>'+twd(x.feeAmt)+'<br><small>'+pct(x.fee)+'</small></td><td>'+twd(x.net)+'</td><td>'+twd(x.first)+'</td><td>'+twd(x.coi1m)+'</td><td>'+(x.adm1m?twd(x.adm1m):'0')+'</td><td>'+sd(x.first-mg.pmt)+'</td><td>'+twd(r1.death)+'</td><td>'+twd(r1.surrender)+'<br><small>扣解約費用 '+pct(r1.sr,0)+'</small></td><td>'+twd(x.first-R.dist)+'</td></tr>';});
 $('cmp').innerHTML=h;
 // 摘要卡
 var r1=s.rows[0],diff=s.first-mg.pmt,pfW1=R.pf.ok?(R.pf.rows[1]||R.pf.rows[0]).W*i.fx:0,t1=R.pf.ok?(R.pf.rows[1]||R.pf.rows[0]).t:2,
  b1=mg.bal(t1),srow=s.rows[Math.min(t1,s.rows.length)-1],cNew=srow.death+pfW1,cOld=R.fund+pfW1;
 $('cards').innerHTML='<div class="c"><small>每月配息 vs 房貸月付</small><b class="'+(diff>=0?'pos':'neg')+'">'+(diff>=0?'+':'−')+twd(Math.abs(diff))+'</b><i>配息 '+twd(s.first)+'／月付 '+twd(mg.pmt)+'</i></div>'+
 '<div class="c"><small>和原頁比，每月配息</small><b class="'+(s.first-R.dist>=0?'pos':'neg')+'">'+(s.first-R.dist>=0?'+':'−')+twd(Math.abs(s.first-R.dist))+'</b><i>原頁 '+twd(R.dist)+'（原頁沒扣費用）</i></div>'+
 '<div class="c"><small>一開始扣的費用</small><b>'+twd(s.feeAmt)+'</b><i>保費的 '+pct(s.fee)+'；第1年保險成本每月約 '+twd(s.coi1m)+'</i></div>'+
 '<div class="c"><small>多出來的身故保障（第1年）</small><b class="pos">+'+twd(r1.death-r1.AV)+'</b><i>身故給 '+twd(r1.death)+'，原頁只有本金 '+twd(R.fund)+'</i></div>'+
 '<div class="c" style="grid-column:1/-1"><small>萬一身故（第'+t1+'年）：新商品身故金＋紅運優身故金 vs 房貸餘額</small><b class="'+(cNew>=b1?'pos':'neg')+'">'+(cNew>=b1?'✅':'⚠️')+' '+wan(cNew)+' vs '+wan(b1)+'</b><i>原頁同一年是 '+wan(cOld)+'（基金本金＋紅運優）'+(R.pf.ok?'':'；'+R.pf.why)+'</i></div>';
 // 現金流
 $('cf').innerHTML=kv('放入「'+p.name+'」的保費（'+pct(i.ratio,0)+'）',twd(R.fund)+(p.fx?'<br><small>≈ '+usd(R.fund/i.fx)+'</small>':''))+
  kv('一開始扣的保費費用（'+pct(s.fee)+'）',twd(s.feeAmt))+kv('實際拿去投資的錢',twd(s.net))+
  kv('基本保額（'+(i.type==='A'?'甲型':'乙型')+'，保費×'+s.mult.toFixed(s.mult%1?4:1).replace(/0+$/,'').replace(/\.$/,'')+'）',twd(s.B))+
  kv('第1個月配息（'+pct(i.yl)+'÷12）',twd(s.first))+kv('第1年保險成本（每月平均，從帳戶扣）',twd(s.coi1m))+
  (p.admin?kv('保單管理費',s.admin?twd(s.admin)+'／月':'0（有勾電子通知，免收）'):'')+
  (i.grace?kv('寬限期 '+i.grace+' 年內月付（只繳息）',twd(mg.io))+kv('寬限期內',sd(s.first-mg.io)):'')+
  kv((i.grace?'寬限期後':'')+'每月本息攤還（'+i.yrs+'年，'+i.rate+'%）',twd(mg.pmt))+kv(i.grace?'寬限期後':'配息 vs 房貸',sd(diff))+
  (s.estCOI?'<div class="note">註：保險成本費率資料只有 30、40、50、60、70、80 歲六個點，中間年齡用前後兩點等比例推算'+(i.age<30?'；未滿 30 歲沒有資料，暫用 30 歲費率':'')+'。</div>':'')+
  (s.truncated?'<div class="note">註：保險成本費率資料只到 80 歲，逐年表只算到 80 歲。</div>':'')+
  (p.fx?'<div class="warn">⚠️ 外幣保單：保費要先換成外幣，配息也是外幣；房貸是台幣，換匯時匯率高低會讓每月實拿台幣變多或變少。本頁用固定匯率 '+i.fx+' 換算。</div>':'')+
  (p.proj?'<div class="warn">⚠️ 這張是「保戶專案」：費用依課程草案（保費費用 1.5%、保單管理費每月 100 元、勾電子通知免收、第1年解約費用 1%）。手邊沒有正式說明書，也沒有寫明誰符合保戶專案資格，請以公司正式公告為準。</div>':'');
 // 保障端
 if(R.pf.ok){var q=R.pf;$('pf').innerHTML=kv('紅運優預算（房貸剩下的錢）',twd(R.budget))+kv('原始保額','US$'+q.S.toFixed(1)+'萬')+kv('第1年保費（只繳1年）',usd(q.p1)+'<br><small>≈ '+twd(q.p1*i.fx)+'</small>')+kv('減額繳清後保額',usd(q.Sp)+'<br><small>≈ '+twd(q.Sp*i.fx)+'</small>')+'<p class="note">這一段和原頁一樣，沒有更動；紅利依中分紅試算，非保證。</p>';}
 else $('pf').innerHTML='<p class="note">'+R.pf.why+'。</p>';
 // 逐年
 var tb='';s.rows.forEach(function(r){var pw=R.pf.ok&&R.pf.rows[r.t-1]?R.pf.rows[r.t-1].W*i.fx:0,bal=mg.bal(r.t),cov=r.death+pw,ok=cov>=bal;
  tb+='<tr><td>'+r.t+'<br><small>('+r.age+')</small></td><td>'+twd(r.pay/12)+'</td><td>'+twd(r.coi)+(r.adm?'<br><small>管理費 '+twd(r.adm)+'</small>':'')+'</td><td>'+twd(r.AV)+'</td><td>'+twd(r.surrender)+'</td><td>'+twd(r.death)+'</td><td>'+(R.pf.ok?twd(pw):'—')+'</td><td>'+twd(bal)+'</td><td>'+(ok?'✅':'⚠️')+' '+wan(cov)+'<br><small>'+(ok?'可覆蓋':'差 '+wan(bal-cov))+'</small></td></tr>';});
 $('tb').innerHTML=tb;
}
document.querySelectorAll('input,select').forEach(function(e){e.addEventListener('input',run);e.addEventListener('change',run);});
$('tg').onclick=function(){var o=$('tw').style.display=='none';$('tw').style.display=o?'':'none';this.textContent=o?'收合逐年明細 ▴':'展開逐年明細 ▾';};
run();})();
