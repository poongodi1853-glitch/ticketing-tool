const STORAGE_KEY = "ticketdesk-tickets";
const sampleTickets = [
  {id:101,title:"Login page not loading",requester:"Aarav",category:"Technical",priority:"High",status:"Open",description:"The login page shows a loading message."},
  {id:102,title:"Update billing details",requester:"Maya",category:"Billing",priority:"Medium",status:"In Progress",description:"Need help updating billing information."},
  {id:103,title:"Profile details corrected",requester:"Ravi",category:"Account",priority:"Low",status:"Resolved",description:"Profile information was updated."}
];
let tickets = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || sampleTickets;
const table = document.getElementById("ticketTable");
const dialog = document.getElementById("ticketDialog");
const form = document.getElementById("ticketForm");

function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(tickets));}
function render(){
  const query=document.getElementById("searchInput").value.toLowerCase();
  const filter=document.getElementById("statusFilter").value;
  const visible=tickets.filter(t=>(filter==="All"||t.status===filter)&&[t.title,t.requester,t.category,String(t.id)].some(v=>v.toLowerCase().includes(query)));
  table.innerHTML=visible.map(t=>`<tr>
    <td>#${t.id} · ${escapeHTML(t.title)}</td><td>${escapeHTML(t.requester)}</td><td>${escapeHTML(t.category)}</td>
    <td class="priority-${t.priority}">${t.priority}</td><td><span class="pill ${t.status.replace(" ","-")}">${t.status}</span></td>
    <td><button class="action-btn" data-id="${t.id}">Next status</button></td></tr>`).join("");
  document.getElementById("emptyState").hidden=visible.length>0;
  document.getElementById("totalCount").textContent=tickets.length;
  document.getElementById("openCount").textContent=tickets.filter(t=>t.status==="Open").length;
  document.getElementById("progressCount").textContent=tickets.filter(t=>t.status==="In Progress").length;
  document.getElementById("resolvedCount").textContent=tickets.filter(t=>t.status==="Resolved").length;
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
document.getElementById("newTicketBtn").addEventListener("click",()=>dialog.showModal());
document.getElementById("closeDialog").addEventListener("click",()=>dialog.close());
document.getElementById("searchInput").addEventListener("input",render);
document.getElementById("statusFilter").addEventListener("change",render);
table.addEventListener("click",event=>{
  const button=event.target.closest("button[data-id]");
  if(!button)return;
  const ticket=tickets.find(t=>t.id===Number(button.dataset.id));
  const states=["Open","In Progress","Resolved"];
  ticket.status=states[(states.indexOf(ticket.status)+1)%states.length];
  save();render();
});
form.addEventListener("submit",event=>{
  event.preventDefault();
  const data=new FormData(form);
  tickets.unshift({id:Date.now(),title:data.get("title").trim(),requester:data.get("requester").trim(),category:data.get("category"),priority:data.get("priority"),status:"Open",description:data.get("description").trim()});
  save();render();form.reset();dialog.close();
});
render();
