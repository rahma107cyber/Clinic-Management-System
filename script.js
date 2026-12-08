const $ = (id) => document.getElementById(id);
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
let patients = read("carepoint_patients");
let appointments = read("carepoint_appointments");
const save = () => { localStorage.setItem("carepoint_patients", JSON.stringify(patients)); localStorage.setItem("carepoint_appointments", JSON.stringify(appointments)); };
const escapeHTML = (value="") => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2400)}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$(name+"View").classList.add("active");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("pageTitle").textContent=name[0].toUpperCase()+name.slice(1);$("sidebar").classList.remove("open");render()}
function openModal(id){$(id).classList.add("open")}
function closeModal(id){$(id).classList.remove("open")}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("todayLabel").textContent=new Intl.DateTimeFormat("en",{weekday:"long",day:"2-digit",month:"long",year:"numeric"}).format(new Date()).toUpperCase();

function openPatientForm(patient=null){
  $("patientForm").reset();$("patientId").value=patient?.id||"";$("patientModalTitle").textContent=patient?"Edit patient":"Add patient";
  if(patient){$("patientName").value=patient.name;$("patientPhone").value=patient.phone;$("patientAge").value=patient.age;$("patientEmail").value=patient.email||""}
  openModal("patientModal");
}
$("addPatientBtn").addEventListener("click",()=>openPatientForm());
$("quickAddPatient").addEventListener("click",()=>openPatientForm());
$("patientForm").addEventListener("submit",e=>{
  e.preventDefault();const id=$("patientId").value;
  const patient={id:id||crypto.randomUUID(),name:$("patientName").value.trim(),phone:$("patientPhone").value.trim(),age:Number($("patientAge").value),email:$("patientEmail").value.trim()};
  if(id){patients=patients.map(p=>p.id===id?patient:p);toast("Patient updated successfully")}
  else{patients.push(patient);toast("Patient added successfully")}
  save();closeModal("patientModal");render();
});
$("patientSearch").addEventListener("input",renderPatients);
$("patientRows").addEventListener("click",e=>{
  const btn=e.target.closest("button");if(!btn)return;const p=patients.find(x=>x.id===btn.dataset.id);if(!p)return;
  if(btn.dataset.action==="edit")openPatientForm(p);
  if(btn.dataset.action==="delete"&&confirm(`Delete ${p.name}?`)){patients=patients.filter(x=>x.id!==p.id);appointments=appointments.filter(a=>a.patientId!==p.id);save();render();toast("Patient deleted")}
});
function renderPatients(){
 const q=($("patientSearch").value||"").toLowerCase();
 const filtered=patients.filter(p=>[p.name,p.phone,p.email].join(" ").toLowerCase().includes(q));
 $("patientRows").innerHTML=filtered.map(p=>`<tr><td><strong>${escapeHTML(p.name)}</strong></td><td>${escapeHTML(p.phone)}</td><td>${escapeHTML(p.email||"—")}</td><td>${p.age}</td><td><button class="action-btn" data-action="edit" data-id="${p.id}">Edit</button><button class="action-btn danger" data-action="delete" data-id="${p.id}">Delete</button></td></tr>`).join("");
 $("patientsEmpty").hidden=filtered.length>0;
}
$("addAppointmentBtn").addEventListener("click",()=>{
 if(!patients.length){toast("Add a patient before scheduling an appointment");showView("patients");return}
 $("appointmentForm").reset();$("appointmentPatient").innerHTML='<option value="">Choose a patient</option>'+patients.map(p=>`<option value="${p.id}">${escapeHTML(p.name)}</option>`).join("");
 $("doctorName").value="Dr. Morgan";$("appointmentModal").querySelector("form").reset();$("appointmentPatient").innerHTML='<option value="">Choose a patient</option>'+patients.map(p=>`<option value="${p.id}">${escapeHTML(p.name)}</option>`).join("");$("doctorName").value="Dr. Morgan";
 const now=new Date();now.setMinutes(now.getMinutes()-now.getTimezoneOffset());$("appointmentDate").min=now.toISOString().slice(0,16);openModal("appointmentModal");
});
$("appointmentForm").addEventListener("submit",e=>{
 e.preventDefault();const patient=patients.find(p=>p.id===$("appointmentPatient").value);if(!patient)return;
 appointments.push({id:crypto.randomUUID(),patientId:patient.id,doctor:$("doctorName").value.trim(),date:$("appointmentDate").value,reason:$("appointmentReason").value.trim(),status:"Pending"});
 save();closeModal("appointmentModal");render();toast("Appointment scheduled");
});
$("appointmentRows").addEventListener("click",e=>{
 const btn=e.target.closest("button");if(!btn)return;const a=appointments.find(x=>x.id===btn.dataset.id);if(!a)return;
 if(btn.dataset.action==="complete"){a.status="Completed";save();render();toast("Visit marked as completed")}
 if(btn.dataset.action==="delete"&&confirm("Delete this appointment?")){appointments=appointments.filter(x=>x.id!==a.id);save();render();toast("Appointment deleted")}
});
function formatDate(value){const d=new Date(value);return isNaN(d)?value:d.toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}
function renderAppointments(){
 $("appointmentRows").innerHTML=appointments.slice().sort((a,b)=>new Date(a.date)-new Date(b.date)).map(a=>{const p=patients.find(x=>x.id===a.patientId);return `<tr><td>${escapeHTML(p?.name||"Unknown patient")}</td><td>${escapeHTML(a.doctor)}</td><td>${escapeHTML(formatDate(a.date))}</td><td>${escapeHTML(a.reason)}</td><td><span class="status ${a.status==="Completed"?"completed":""}">${a.status}</span></td><td>${a.status!=="Completed"?`<button class="action-btn" data-action="complete" data-id="${a.id}">Complete</button>`:""}<button class="action-btn danger" data-action="delete" data-id="${a.id}">Delete</button></td></tr>`}).join("");
 $("appointmentsEmpty").hidden=appointments.length>0;
}
function renderDashboard(){
 $("totalPatients").textContent=patients.length;$("totalAppointments").textContent=appointments.length;
 $("completedVisits").textContent=appointments.filter(a=>a.status==="Completed").length;$("pendingVisits").textContent=appointments.filter(a=>a.status!=="Completed").length;
 const upcoming=appointments.filter(a=>a.status!=="Completed").slice().sort((a,b)=>new Date(a.date)-new Date(b.date)).slice(0,5);
 $("upcomingRows").innerHTML=upcoming.map(a=>{const p=patients.find(x=>x.id===a.patientId);return `<tr><td>${escapeHTML(p?.name||"Unknown")}</td><td>${escapeHTML(a.doctor)}</td><td>${escapeHTML(formatDate(a.date))}</td><td><span class="status">Pending</span></td></tr>`}).join("");
 $("upcomingEmpty").hidden=upcoming.length>0;
}
function render(){renderDashboard();renderPatients();renderAppointments()}
render();
