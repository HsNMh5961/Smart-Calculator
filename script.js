const $ = (id) => document.getElementById(id);
const resultEl = $("result"), expressionEl = $("expression"), hintEl = $("displayHint");
let current = "0", previous = null, operator = null, shouldReset = false, expression = "";
let history = JSON.parse(localStorage.getItem("smartCalcHistory") || "[]");
const themeNames = {dark:"Modern Dark",glass:"Glassmorphism",light:"Light Mode",retro:"Retro Classic"};

function updateDisplay(){ resultEl.textContent=current; expressionEl.textContent=expression; }
function inputDigit(d){ if(shouldReset){current=d;shouldReset=false;} else current=current==="0"?d:current+d; updateDisplay(); }
function chooseOperator(op){
  if(operator && !shouldReset) calculate(false);
  previous=Number(current); operator=op; expression=`${format(previous)} ${op}`; shouldReset=true; updateDisplay();
}
function format(n){return Number.isFinite(n)?Number(n.toPrecision(12)).toString():"خطا";}
function calculate(save=true){
  if(operator===null || previous===null)return;
  const a=previous,b=Number(current); let value;
  if(operator==="+")value=a+b;
  if(operator==="−")value=a-b;
  if(operator==="×")value=a*b;
  if(operator==="÷")value=b===0?NaN:a/b;
  const oldExpression=`${format(a)} ${operator} ${format(b)}`;
  current=Number.isFinite(value)?format(value):"خطا";
  expression=oldExpression+" ="; operator=null;previous=null;shouldReset=true;
  updateDisplay(); hintEl.textContent=Number.isFinite(value)?"محاسبه با موفقیت انجام شد":"تقسیم بر صفر مجاز نیست";
  if(save && Number.isFinite(value)){history.unshift({expression:oldExpression,result:current});history=history.slice(0,12);localStorage.setItem("smartCalcHistory",JSON.stringify(history));renderHistory();}
}
function clearAll(){current="0";previous=null;operator=null;expression="";shouldReset=false;hintEl.textContent="آماده محاسبه";updateDisplay();}
function decimal(){if(shouldReset){current="0.";shouldReset=false;}else if(!current.includes("."))current+=".";updateDisplay();}
function sign(){if(current!=="0"&&current!=="خطا")current=current.startsWith("-")?current.slice(1):"-"+current;updateDisplay();}
function percent(){if(current!=="خطا")current=format(Number(current)/100);updateDisplay();}
function renderHistory(){
 const list=$("historyList");
 if(!history.length){list.innerHTML='<p class="empty-history">هنوز محاسبه‌ای انجام نشده است.</p>';return;}
 list.innerHTML="";
 history.forEach(item=>{const btn=document.createElement("button");btn.className="history-item";btn.innerHTML=`<span><small>${item.expression}</small>نتیجه</span><strong>${item.result}</strong>`;btn.addEventListener("click",()=>{current=item.result;expression=item.expression+" =";shouldReset=true;updateDisplay();});list.appendChild(btn);});
}
function setTheme(theme){
 document.body.dataset.theme=theme;
 document.querySelectorAll(".theme-option").forEach(el=>{const active=el.dataset.themeChoice===theme;el.classList.toggle("selected",active);el.setAttribute("aria-pressed",String(active));});
 localStorage.setItem("smartCalcTheme",theme);
}
function openPanel(tab="themes"){
 $("sidePanel").classList.add("open");$("backdrop").classList.add("show");
 document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===tab));
 $("themesTab").classList.toggle("hidden",tab!=="themes");$("historyTab").classList.toggle("hidden",tab!=="history");
 $("panelTitle").textContent=tab==="themes"?"تنظیمات":"تاریخچه";
}
function closePanel(){$("sidePanel").classList.remove("open");$("backdrop").classList.remove("show");}
document.querySelectorAll(".key").forEach(btn=>btn.addEventListener("click",()=>{
 const value=btn.dataset.value, action=btn.dataset.action;
 if(value!==undefined){if(["+","−","×","÷"].includes(value))chooseOperator(value);else inputDigit(value);}
 if(action==="clear")clearAll();if(action==="decimal")decimal();if(action==="sign")sign();if(action==="percent")percent();if(action==="equals")calculate();
}));
document.querySelectorAll(".theme-option").forEach(btn=>btn.addEventListener("click",()=>setTheme(btn.dataset.themeChoice)));
$("settingsToggle").addEventListener("click",()=>openPanel("themes"));
$("historyToggle").addEventListener("click",()=>openPanel("history"));
$("panelClose").addEventListener("click",closePanel);$("backdrop").addEventListener("click",closePanel);
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>openPanel(tab.dataset.tab)));
$("clearHistory").addEventListener("click",()=>{history=[];localStorage.removeItem("smartCalcHistory");renderHistory();});
$("historySwitch").addEventListener("change",e=>{$("historyToggle").style.display=e.target.checked?"grid":"none";});
document.addEventListener("keydown",e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(/^[0-9]$/.test(e.key))inputDigit(e.key);
 else if(e.key===".")decimal();
 else if(e.key==="+")chooseOperator("+");
 else if(e.key==="-")chooseOperator("−");
 else if(e.key==="*")chooseOperator("×");
 else if(e.key==="/"){e.preventDefault();chooseOperator("÷");}
 else if(e.key==="Enter"||e.key==="=")calculate();
 else if(e.key==="Escape")clearAll();
 else if(e.key==="Backspace"){current=current.length>1?current.slice(0,-1):"0";updateDisplay();}
 else if(e.key==="%")percent();
});
setTheme(localStorage.getItem("smartCalcTheme")||"dark");renderHistory();updateDisplay();
