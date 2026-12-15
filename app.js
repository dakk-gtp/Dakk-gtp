import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const $ = (id) => document.getElementById(id);
let supabase = null, session = null, selectedPlan = "pro_monthly";
const plans = {pro_monthly:{name:"Pro",price:99},power_monthly:{name:"Power",price:199}};

document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".tab").forEach(b=>b.classList.remove("active"));
 btn.classList.add("active");
 document.querySelectorAll(".panel").forEach(p=>p.classList.add("hidden"));
 $(btn.dataset.tab).classList.remove("hidden");
}));

document.querySelectorAll(".buy").forEach(btn=>btn.addEventListener("click",()=>{
 selectedPlan=btn.dataset.buy;
 $("selectedPlan").textContent=`${plans[selectedPlan].name} – ₹${plans[selectedPlan].price}/month`;
 document.querySelector('[data-tab="payment"]').click();
}));

async function loadConfig(){
 try{
  const r=await fetch("/api/config");
  const c=await r.json();
  if(!r.ok) throw new Error(c.error||"Config unavailable");
  $("upiIdText").textContent=c.upiId||"Not configured";
  const amount=plans[selectedPlan].price;
  const uri=`upi://pay?pa=${encodeURIComponent(c.upiId)}&pn=${encodeURIComponent(c.upiName||"DakGTV Studio")}&am=${amount}.00&cu=INR&tn=${encodeURIComponent("DakGTV "+plans[selectedPlan].name)}`;
  $("upiPay").href=uri;
  $("upiQr").src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data="+encodeURIComponent(uri);
 }catch(e){$("upiIdText").textContent="Payment setup incomplete";}
}
loadConfig();
document.querySelectorAll(".buy").forEach(b=>b.addEventListener("click",loadConfig));

$("chatForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const prompt=$("prompt").value.trim(); if(!prompt)return;
 addBubble(prompt,true); $("prompt").value=""; $("chatStatus").textContent="Thinking…";
 const button=e.submitter; if(button)button.disabled=true;
 try{
  const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json",...(session?{Authorization:"Bearer "+session.access_token}:{})},body:JSON.stringify({message:prompt})});
  const data=await r.json(); if(!r.ok)throw new Error(data.error||"AI request failed");
  addBubble(data.reply,false); $("chatStatus").textContent="";
 }catch(err){$("chatStatus").textContent=err.message;}
 finally{if(button)button.disabled=false;}
});
function addBubble(text,user){
 const d=document.createElement("div");d.className="bubble rounded-2xl p-3 "+(user?"ml-auto bg-indigo-600":"glass");
 d.textContent=text;$("messages").appendChild(d);$("messages").scrollTop=$("messages").scrollHeight;
}

$("paymentForm").addEventListener("submit",async e=>{
 e.preventDefault(); const utr=$("utr").value.trim(); $("paymentStatus").textContent="Submitting…";
 try{
  const r=await fetch("/api/payments/submit",{method:"POST",headers:{"Content-Type":"application/json",...(session?{Authorization:"Bearer "+session.access_token}:{})},body:JSON.stringify({utr,plan:selectedPlan})});
  const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not submit");
  $("paymentStatus").textContent="Submitted. Your request is pending manual payment verification.";
 }catch(err){$("paymentStatus").textContent=err.message;}
});

async function initAuth(){
 try{
  const r=await fetch("/api/config");const c=await r.json();
  if(!c.supabaseUrl||!c.supabaseAnonKey) return;
  supabase=createClient(c.supabaseUrl,c.supabaseAnonKey);
  const {data}=await supabase.auth.getSession();session=data.session;showAuth();
  supabase.auth.onAuthStateChange((_event,s)=>{session=s;showAuth();});
 }catch{}
}
function showAuth(){
 $("accountStatus").textContent=session?"Signed in":"Free plan";
 $("authStatus").textContent=session?`Signed in as ${session.user.email}`:"Create an account or sign in.";
 $("authForm").classList.toggle("hidden",!!session);$("signOut").classList.toggle("hidden",!session);
}
$("signUp").addEventListener("click",async e=>{e.preventDefault();if(!supabase)return $("authStatus").textContent="Supabase is not configured yet.";
 const {error}=await supabase.auth.signUp({email:$("email").value,password:$("password").value});
 $("authStatus").textContent=error?error.message:"Check your email to confirm your account."});
$("signIn").addEventListener("click",async e=>{e.preventDefault();if(!supabase)return $("authStatus").textContent="Supabase is not configured yet.";
 const {error}=await supabase.auth.signInWithPassword({email:$("email").value,password:$("password").value});
 $("authStatus").textContent=error?error.message:"Signed in."});
$("signOut").addEventListener("click",async()=>{await supabase?.auth.signOut();});
initAuth();