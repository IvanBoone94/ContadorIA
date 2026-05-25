import { useState, useEffect, useRef } from "react";
import { db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

// ── Storage helpers (Firebase) ───────────────────────────────────
const DOC_REF = () => doc(db, "users", "ivan");

async function load() {
  try {
    const snap = await getDoc(DOC_REF());
    return snap.exists() ? snap.data().financeiro : null;
  } catch (e) {
    console.error("Load error:", e);
    return null;
  }
}

async function save(data) {
  try {
    await setDoc(DOC_REF(), { financeiro: data }, { merge: true });
  } catch (e) {
    console.error("Save error:", e);
  }
}

// ── Initial state ────────────────────────────────────────────────
const today = new Date();
const currentMonth = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}`;

const INITIAL_PERSONAL_CATEGORIES = [
  { id:"sup", name:"Supermercado", icon:"🛒", color:"#4ade80" },
  { id:"energia", name:"Energia", icon:"⚡", color:"#facc15" },
  { id:"agua", name:"Água", icon:"💧", color:"#60a5fa" },
  { id:"internet", name:"Internet", icon:"📶", color:"#a78bfa" },
  { id:"celular", name:"Plano de Celular", icon:"📱", color:"#f472b6" },
  { id:"carro_parcela", name:"Parcela do Carro", icon:"🚗", color:"#fb923c" },
  { id:"seguro", name:"Seguro do Carro", icon:"🛡️", color:"#94a3b8" },
  { id:"saude", name:"Plano de Saúde", icon:"❤️", color:"#f87171" },
  { id:"gasolina", name:"Gasolina", icon:"⛽", color:"#fbbf24" },
  { id:"crossfit", name:"Crossfit", icon:"🏋️", color:"#34d399" },
  { id:"alimentacao_fora", name:"Alimentação Fora", icon:"🍽️", color:"#f97316" },
  { id:"mounjaro", name:"Mounjaro", icon:"💊", color:"#c084fc" },
  { id:"extras_pessoal", name:"Extras", icon:"📦", color:"#64748b" },
];

const INITIAL_AGENCY_CATEGORIES = [
  { id:"aluguel", name:"Aluguel", icon:"🏢", color:"#60a5fa" },
  { id:"condominio", name:"Condomínio", icon:"🏙️", color:"#818cf8" },
  { id:"ag_energia", name:"Energia", icon:"⚡", color:"#facc15" },
  { id:"ag_agua", name:"Água", icon:"💧", color:"#38bdf8" },
  { id:"ag_internet", name:"Internet", icon:"📶", color:"#a78bfa" },
  { id:"contabilidade", name:"Contabilidade", icon:"📊", color:"#34d399" },
  { id:"imposto", name:"Impostos", icon:"🏛️", color:"#f87171" },
  { id:"estagiario", name:"Estagiário", icon:"👨‍💼", color:"#94a3b8" },
  { id:"videomaker", name:"Videomaker", icon:"🎥", color:"#fb923c" },
  { id:"atendimento", name:"Atendimento", icon:"📞", color:"#4ade80" },
  { id:"social_media", name:"Social Media", icon:"📱", color:"#f472b6" },
  { id:"designer", name:"Designer", icon:"🎨", color:"#c084fc" },
  { id:"copywriter", name:"Copywriter", icon:"✍️", color:"#fbbf24" },
  { id:"editor_video", name:"Editor de Vídeo", icon:"🎬", color:"#38bdf8" },
  { id:"plataformas", name:"Plataformas", icon:"💻", color:"#64748b" },
  { id:"alimentacao_ag", name:"Alimentação", icon:"🍽️", color:"#f97316" },
  { id:"extras_ag", name:"Extras", icon:"📦", color:"#475569" },
];

const RECURRING_PERSONAL = [
  { categoryId:"sup", day:1, amount:1700, name:"Supermercado" },
  { categoryId:"energia", day:10, amount:500, name:"Energia" },
  { categoryId:"agua", day:10, amount:80, name:"Água" },
  { categoryId:"internet", day:5, amount:100, name:"Internet" },
  { categoryId:"celular", day:5, amount:200, name:"Plano de Celular" },
  { categoryId:"carro_parcela", day:15, amount:1700, name:"Parcela do Carro" },
  { categoryId:"seguro", day:15, amount:350, name:"Seguro do Carro" },
  { categoryId:"saude", day:5, amount:360, name:"Plano de Saúde" },
  { categoryId:"crossfit", day:5, amount:350, name:"Crossfit" },
  { categoryId:"mounjaro", day:1, amount:1400, name:"Mounjaro" },
];

const RECURRING_AGENCY = [
  { categoryId:"aluguel", day:5, amount:1800, name:"Aluguel" },
  { categoryId:"condominio", day:5, amount:700, name:"Condomínio" },
  { categoryId:"ag_energia", day:10, amount:400, name:"Energia" },
  { categoryId:"ag_agua", day:10, amount:100, name:"Água" },
  { categoryId:"ag_internet", day:5, amount:100, name:"Internet" },
  { categoryId:"contabilidade", day:10, amount:410, name:"Contabilidade" },
  { categoryId:"imposto", day:20, amount:2000, name:"Impostos" },
  { categoryId:"estagiario", day:5, amount:1300, name:"Estagiário" },
  { categoryId:"videomaker", day:5, amount:4300, name:"Videomaker" },
  { categoryId:"atendimento", day:5, amount:2300, name:"Atendimento" },
  { categoryId:"social_media", day:5, amount:3300, name:"Social Media" },
  { categoryId:"designer", day:5, amount:3300, name:"Designer" },
  { categoryId:"copywriter", day:5, amount:3000, name:"Copywriter" },
  { categoryId:"editor_video", day:5, amount:3000, name:"Editor de Vídeo" },
];

function getInitialData() {
  return {
    personal: { categories: INITIAL_PERSONAL_CATEGORIES, transactions: [], balances: {}, recurring: RECURRING_PERSONAL },
    agency: { categories: INITIAL_AGENCY_CATEGORIES, transactions: [], balances: {}, recurring: RECURRING_AGENCY },
    chatHistory: [],
  };
}

// ── Helpers ──────────────────────────────────────────────────────
const fmt = (v) => new Intl.NumberFormat("pt-BR", { style:"currency", currency:"BRL" }).format(v||0);
const fmtDate = (d) => new Date(d+"T12:00:00").toLocaleDateString("pt-BR");
const monthLabel = (m) => { const [y,mo] = m.split("-"); const names=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"]; return `${names[parseInt(mo)-1]}/${y}`; };

function getDaysInMonth(month) {
  const [y,m] = month.split("-").map(Number);
  return new Date(y,m,0).getDate();
}

function getMonthTransactions(transactions, month) {
  return transactions.filter(t => t.date && t.date.startsWith(month));
}

function calcBalance(transactions, month) {
  const txs = getMonthTransactions(transactions, month);
  const income = txs.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const expense = txs.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  return { income, expense, net: income - expense };
}

// ── Components ───────────────────────────────────────────────────
function Loader() {
  return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"#0a0f1e"}}>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:48,marginBottom:16}}>💼</div>
        <div style={{color:"#64748b",fontFamily:"'DM Sans',sans-serif"}}>Carregando seu financeiro...</div>
      </div>
    </div>
  );
}

function TabBar({ active, onChange }) {
  const tabs = [
    { id:"dashboard", label:"Dashboard", icon:"📊" },
    { id:"personal", label:"Pessoal", icon:"👤" },
    { id:"agency", label:"Agência", icon:"🏢" },
    { id:"cashflow", label:"Fluxo", icon:"📈" },
    { id:"report", label:"Relatório", icon:"🎯" },
    { id:"chat", label:"Contador IA", icon:"🤖" },
  ];
  return (
    <div style={{display:"flex",background:"#0d1425",borderTop:"1px solid #1e2d4a",overflowX:"auto",flexShrink:0}}>
      {tabs.map(t=>(
        <button key={t.id} onClick={()=>onChange(t.id)} style={{
          flex:"0 0 auto",padding:"12px 16px",border:"none",background:"none",
          color: active===t.id ? "#38bdf8" : "#64748b",
          borderBottom: active===t.id ? "2px solid #38bdf8" : "2px solid transparent",
          cursor:"pointer",fontSize:12,fontFamily:"'DM Sans',sans-serif",
          display:"flex",flexDirection:"column",alignItems:"center",gap:4,minWidth:72,
          transition:"all 0.2s",
        }}>
          <span style={{fontSize:18}}>{t.icon}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{background:"#0d1425",border:"1px solid #1e2d4a",borderRadius:16,padding:20,...style}}>
      {children}
    </div>
  );
}

function StatCard({ label, value, sub, color="#38bdf8", icon }) {
  return (
    <Card style={{flex:1,minWidth:140}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
        <span style={{fontSize:22}}>{icon}</span>
        <span style={{color:"#64748b",fontSize:12,fontFamily:"'DM Sans',sans-serif"}}>{label}</span>
      </div>
      <div style={{color,fontSize:22,fontWeight:700,fontFamily:"monospace"}}>{value}</div>
      {sub && <div style={{color:"#475569",fontSize:11,marginTop:4,fontFamily:"'DM Sans',sans-serif"}}>{sub}</div>}
    </Card>
  );
}

const inputStyle = {
  background:"#1a2540",border:"1px solid #2a3a5a",borderRadius:10,
  color:"#e2e8f0",padding:"10px 14px",width:"100%",boxSizing:"border-box",
  fontSize:14,fontFamily:"'DM Sans',sans-serif",outline:"none",
};

const btnStyle = (color) => ({
  background:`${color}18`,border:`1px solid ${color}`,borderRadius:10,color,
  padding:"10px 16px",cursor:"pointer",fontSize:13,
  fontFamily:"'DM Sans',sans-serif",fontWeight:600,transition:"all 0.2s",
});

// ── Dashboard ────────────────────────────────────────────────────
function Dashboard({ data, month }) {
  const pb = calcBalance(data.personal.transactions, month);
  const ab = calcBalance(data.agency.transactions, month);
  const totalIncome = pb.income + ab.income;
  const totalExpense = pb.expense + ab.expense;
  const totalNet = totalIncome - totalExpense;

  const allExpenses = [...data.personal.transactions, ...data.agency.transactions]
    .filter(t=>t.type==="expense" && t.date?.startsWith(month));
  const byCat = {};
  allExpenses.forEach(t=>{ byCat[t.categoryId] = (byCat[t.categoryId]||0)+t.amount; });
  const allCats = [...data.personal.categories, ...data.agency.categories];
  const topCats = Object.entries(byCat).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,v])=>{
    const cat = allCats.find(c=>c.id===id)||{name:id,icon:"📦",color:"#64748b"};
    return { ...cat, total:v };
  });

  const day = today.getDate();
  const alerts = [];
  [...data.personal.recurring, ...data.agency.recurring].forEach(r=>{
    if(r.day >= day && r.day <= day+5) alerts.push(r);
    else if(r.day < day && !allExpenses.find(t=>t.categoryId===r.categoryId)) alerts.push({...r,overdue:true});
  });

  return (
    <div style={{padding:16,display:"flex",flexDirection:"column",gap:16}}>
      <div style={{color:"#e2e8f0",fontSize:18,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>Visão Geral — {monthLabel(month)}</div>
      <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
        <StatCard icon="💰" label="Receita Total" value={fmt(totalIncome)} color="#4ade80" />
        <StatCard icon="💸" label="Gasto Total" value={fmt(totalExpense)} color="#f87171" />
        <StatCard icon="📊" label="Saldo" value={fmt(totalNet)} color={totalNet>=0?"#4ade80":"#f87171"} />
      </div>
      <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
        <Card style={{flex:1,minWidth:140}}>
          <div style={{color:"#64748b",fontSize:11,marginBottom:8}}>👤 PESSOAL</div>
          <div style={{color:"#4ade80",fontSize:14,fontFamily:"monospace"}}>+ {fmt(pb.income)}</div>
          <div style={{color:"#f87171",fontSize:14,fontFamily:"monospace"}}>- {fmt(pb.expense)}</div>
          <div style={{color:pb.net>=0?"#38bdf8":"#fb923c",fontSize:16,fontWeight:700,marginTop:8,fontFamily:"monospace"}}>{fmt(pb.net)}</div>
        </Card>
        <Card style={{flex:1,minWidth:140}}>
          <div style={{color:"#64748b",fontSize:11,marginBottom:8}}>🏢 AGÊNCIA</div>
          <div style={{color:"#4ade80",fontSize:14,fontFamily:"monospace"}}>+ {fmt(ab.income)}</div>
          <div style={{color:"#f87171",fontSize:14,fontFamily:"monospace"}}>- {fmt(ab.expense)}</div>
          <div style={{color:ab.net>=0?"#38bdf8":"#fb923c",fontSize:16,fontWeight:700,marginTop:8,fontFamily:"monospace"}}>{fmt(ab.net)}</div>
        </Card>
      </div>
      {topCats.length > 0 && (
        <Card>
          <div style={{color:"#94a3b8",fontSize:12,marginBottom:12}}>🔥 MAIORES GASTOS</div>
          {topCats.map(c=>(
            <div key={c.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
              <span style={{fontSize:18}}>{c.icon}</span>
              <div style={{flex:1}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{color:"#cbd5e1",fontSize:13}}>{c.name}</span>
                  <span style={{color:"#f87171",fontSize:13,fontFamily:"monospace"}}>{fmt(c.total)}</span>
                </div>
                <div style={{height:4,background:"#1e2d4a",borderRadius:2}}>
                  <div style={{height:4,background:c.color,borderRadius:2,width:`${Math.min(100,(c.total/totalExpense)*100)}%`}} />
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
      {alerts.length > 0 && (
        <Card style={{borderColor:"#f97316"}}>
          <div style={{color:"#f97316",fontSize:12,marginBottom:12}}>⚠️ ALERTAS DE VENCIMENTO</div>
          {alerts.slice(0,5).map((a,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid #1e2d4a"}}>
              <span style={{color:"#cbd5e1",fontSize:13}}>{a.overdue?"🔴":"🟡"} {a.name}</span>
              <div style={{textAlign:"right"}}>
                <div style={{color:"#f97316",fontSize:12,fontFamily:"monospace"}}>{fmt(a.amount)}</div>
                <div style={{color:"#64748b",fontSize:11}}>{a.overdue?"Vencida!":`Dia ${a.day}`}</div>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}

// ── Finance Panel ────────────────────────────────────────────────
function FinancePanel({ side, data, month, onUpdate }) {
  const sideData = data[side];
  const [showAddCat, setShowAddCat] = useState(false);
  const [showAddTx, setShowAddTx] = useState(false);
  const [showAddBalance, setShowAddBalance] = useState(false);
  const [newCat, setNewCat] = useState({ name:"", icon:"📦", color:"#64748b" });
  const [newTx, setNewTx] = useState({ type:"expense", amount:"", categoryId:"", description:"", date:today.toISOString().split("T")[0] });
  const [newBalance, setNewBalance] = useState({ amount:"", description:"", date:today.toISOString().split("T")[0] });
  const [editCat, setEditCat] = useState(null);

  const bal = calcBalance(sideData.transactions, month);
  const txs = getMonthTransactions(sideData.transactions, month).sort((a,b)=>b.date?.localeCompare(a.date));
  const byCat = {};
  txs.filter(t=>t.type==="expense").forEach(t=>{ byCat[t.categoryId]=(byCat[t.categoryId]||0)+t.amount; });

  const addCategory = () => {
    if(!newCat.name) return;
    const id = "cat_"+Date.now();
    const updated = { ...data };
    updated[side] = { ...sideData, categories:[...sideData.categories, {...newCat,id}] };
    onUpdate(updated);
    setNewCat({ name:"", icon:"📦", color:"#64748b" });
    setShowAddCat(false);
  };

  const deleteCategory = (id) => {
    const updated = { ...data };
    updated[side] = { ...sideData, categories: sideData.categories.filter(c=>c.id!==id) };
    onUpdate(updated);
    setEditCat(null);
  };

  const updateCategory = () => {
    const updated = { ...data };
    updated[side] = { ...sideData, categories: sideData.categories.map(c=>c.id===editCat.id?editCat:c) };
    onUpdate(updated);
    setEditCat(null);
  };

  const addTransaction = () => {
    if(!newTx.amount || !newTx.categoryId) return;
    const tx = { id:"tx_"+Date.now(), ...newTx, amount:parseFloat(newTx.amount) };
    const updated = { ...data };
    updated[side] = { ...sideData, transactions:[...sideData.transactions, tx] };
    onUpdate(updated);
    setNewTx({ type:"expense", amount:"", categoryId:"", description:"", date:today.toISOString().split("T")[0] });
    setShowAddTx(false);
  };

  const addBalance = () => {
    if(!newBalance.amount) return;
    const tx = { id:"bal_"+Date.now(), type:"income", amount:parseFloat(newBalance.amount), categoryId:"entrada", description:newBalance.description||"Entrada de valor", date:newBalance.date };
    const updated = { ...data };
    updated[side] = { ...sideData, transactions:[...sideData.transactions, tx] };
    onUpdate(updated);
    setNewBalance({ amount:"", description:"", date:today.toISOString().split("T")[0] });
    setShowAddBalance(false);
  };

  const deleteTransaction = (id) => {
    const updated = { ...data };
    updated[side] = { ...sideData, transactions: sideData.transactions.filter(t=>t.id!==id) };
    onUpdate(updated);
  };

  const label = side==="personal"?"👤 Pessoal":"🏢 Agência";

  return (
    <div style={{padding:16,display:"flex",flexDirection:"column",gap:14}}>
      <div style={{color:"#e2e8f0",fontSize:18,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>{label} — {monthLabel(month)}</div>
      <div style={{display:"flex",gap:10}}>
        <StatCard icon="💰" label="Entradas" value={fmt(bal.income)} color="#4ade80" />
        <StatCard icon="💸" label="Saídas" value={fmt(bal.expense)} color="#f87171" />
      </div>
      <StatCard icon="💳" label="Saldo do Mês" value={fmt(bal.net)} color={bal.net>=0?"#38bdf8":"#fb923c"} />
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        <button onClick={()=>setShowAddBalance(!showAddBalance)} style={btnStyle("#4ade80")}>+ Entrada</button>
        <button onClick={()=>setShowAddTx(!showAddTx)} style={btnStyle("#f87171")}>+ Gasto</button>
        <button onClick={()=>setShowAddCat(!showAddCat)} style={btnStyle("#38bdf8")}>+ Categoria</button>
      </div>
      {showAddBalance && (
        <Card style={{borderColor:"#4ade80"}}>
          <div style={{color:"#4ade80",fontSize:13,marginBottom:12}}>💰 Registrar Entrada</div>
          <input placeholder="Valor (R$)" type="number" value={newBalance.amount} onChange={e=>setNewBalance({...newBalance,amount:e.target.value})} style={inputStyle} />
          <input placeholder="Descrição (ex: Salário, Cliente X...)" value={newBalance.description} onChange={e=>setNewBalance({...newBalance,description:e.target.value})} style={{...inputStyle,marginTop:8}} />
          <input type="date" value={newBalance.date} onChange={e=>setNewBalance({...newBalance,date:e.target.value})} style={{...inputStyle,marginTop:8}} />
          <button onClick={addBalance} style={{...btnStyle("#4ade80"),marginTop:10,width:"100%"}}>Salvar Entrada</button>
        </Card>
      )}
      {showAddTx && (
        <Card style={{borderColor:"#f87171"}}>
          <div style={{color:"#f87171",fontSize:13,marginBottom:12}}>💸 Registrar Gasto</div>
          <input placeholder="Valor (R$)" type="number" value={newTx.amount} onChange={e=>setNewTx({...newTx,amount:e.target.value})} style={inputStyle} />
          <select value={newTx.categoryId} onChange={e=>setNewTx({...newTx,categoryId:e.target.value})} style={{...inputStyle,marginTop:8}}>
            <option value="">Selecione a categoria</option>
            {sideData.categories.map(c=><option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
          <input placeholder="Descrição (opcional)" value={newTx.description} onChange={e=>setNewTx({...newTx,description:e.target.value})} style={{...inputStyle,marginTop:8}} />
          <input type="date" value={newTx.date} onChange={e=>setNewTx({...newTx,date:e.target.value})} style={{...inputStyle,marginTop:8}} />
          <button onClick={addTransaction} style={{...btnStyle("#f87171"),marginTop:10,width:"100%"}}>Salvar Gasto</button>
        </Card>
      )}
      {showAddCat && (
        <Card style={{borderColor:"#38bdf8"}}>
          <div style={{color:"#38bdf8",fontSize:13,marginBottom:12}}>📂 Nova Categoria</div>
          <input placeholder="Nome da categoria" value={newCat.name} onChange={e=>setNewCat({...newCat,name:e.target.value})} style={inputStyle} />
          <input placeholder="Ícone (emoji)" value={newCat.icon} onChange={e=>setNewCat({...newCat,icon:e.target.value})} style={{...inputStyle,marginTop:8}} />
          <input type="color" value={newCat.color} onChange={e=>setNewCat({...newCat,color:e.target.value})} style={{...inputStyle,marginTop:8,height:40,padding:4}} />
          <button onClick={addCategory} style={{...btnStyle("#38bdf8"),marginTop:10,width:"100%"}}>Criar Categoria</button>
        </Card>
      )}
      {editCat && (
        <Card style={{borderColor:"#fbbf24"}}>
          <div style={{color:"#fbbf24",fontSize:13,marginBottom:12}}>✏️ Editar Categoria</div>
          <input value={editCat.name} onChange={e=>setEditCat({...editCat,name:e.target.value})} style={inputStyle} />
          <input value={editCat.icon} onChange={e=>setEditCat({...editCat,icon:e.target.value})} style={{...inputStyle,marginTop:8}} />
          <div style={{display:"flex",gap:8,marginTop:10}}>
            <button onClick={updateCategory} style={{...btnStyle("#fbbf24"),flex:1}}>Salvar</button>
            <button onClick={()=>deleteCategory(editCat.id)} style={{...btnStyle("#f87171"),flex:1}}>Apagar</button>
            <button onClick={()=>setEditCat(null)} style={{...btnStyle("#64748b"),flex:1}}>Cancelar</button>
          </div>
        </Card>
      )}
      <Card>
        <div style={{color:"#94a3b8",fontSize:11,marginBottom:12}}>CATEGORIAS DO MÊS</div>
        {sideData.categories.map(c=>(
          <div key={c.id} onClick={()=>setEditCat(c)} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #1e2d4a",cursor:"pointer"}}>
            <span style={{fontSize:20}}>{c.icon}</span>
            <span style={{flex:1,color:"#cbd5e1",fontSize:13}}>{c.name}</span>
            <span style={{color:byCat[c.id]?"#f87171":"#475569",fontSize:13,fontFamily:"monospace"}}>{byCat[c.id]?fmt(byCat[c.id]):"—"}</span>
          </div>
        ))}
      </Card>
      {txs.length > 0 && (
        <Card>
          <div style={{color:"#94a3b8",fontSize:11,marginBottom:12}}>LANÇAMENTOS DO MÊS</div>
          {txs.map(t=>{
            const cat = sideData.categories.find(c=>c.id===t.categoryId)||{icon:"📦",name:t.categoryId,color:"#64748b"};
            return (
              <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #1e2d4a"}}>
                <span style={{fontSize:18}}>{cat.icon}</span>
                <div style={{flex:1}}>
                  <div style={{color:"#cbd5e1",fontSize:13}}>{t.description||cat.name}</div>
                  <div style={{color:"#475569",fontSize:11}}>{fmtDate(t.date)}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{color:t.type==="income"?"#4ade80":"#f87171",fontSize:14,fontFamily:"monospace"}}>
                    {t.type==="income"?"+":"-"}{fmt(t.amount)}
                  </div>
                  <button onClick={()=>deleteTransaction(t.id)} style={{background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:11}}>✕</button>
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}

// ── Cash Flow ────────────────────────────────────────────────────
function CashFlow({ data, month }) {
  const [view, setView] = useState("both");
  const days = getDaysInMonth(month);
  const rows = [];
  for(let d=1;d<=days;d++){
    const dateStr = `${month}-${String(d).padStart(2,"0")}`;
    const ptxs = data.personal.transactions.filter(t=>t.date===dateStr);
    const atxs = data.agency.transactions.filter(t=>t.date===dateStr);
    const allTxs = view==="personal"?ptxs:view==="agency"?atxs:[...ptxs,...atxs];
    const income = allTxs.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
    const expense = allTxs.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
    if(income||expense||d===today.getDate()) rows.push({d,dateStr,income,expense,net:income-expense,txs:allTxs});
  }
  let running = 0;
  rows.forEach(r=>{ running+=r.net; r.running=running; });

  return (
    <div style={{padding:16,display:"flex",flexDirection:"column",gap:14}}>
      <div style={{color:"#e2e8f0",fontSize:18,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>Fluxo de Caixa — {monthLabel(month)}</div>
      <div style={{display:"flex",gap:8}}>
        {["both","personal","agency"].map(v=>(
          <button key={v} onClick={()=>setView(v)} style={{...btnStyle(view===v?"#38bdf8":"#1e2d4a"),flex:1,fontSize:12,padding:"8px 4px"}}>
            {v==="both"?"Ambos":v==="personal"?"Pessoal":"Agência"}
          </button>
        ))}
      </div>
      <Card>
        {rows.length===0?(
          <div style={{color:"#475569",textAlign:"center",padding:24}}>Nenhum lançamento este mês ainda.</div>
        ):rows.map(r=>(
          <div key={r.d} style={{borderBottom:"1px solid #1e2d4a",padding:"10px 0"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{color:r.d===today.getDate()?"#38bdf8":"#94a3b8",fontSize:13,fontFamily:"monospace",fontWeight:r.d===today.getDate()?700:400}}>
                {r.d===today.getDate()?"→ ":""}{String(r.d).padStart(2,"0")}/{month.split("-")[1]}
              </span>
              <div style={{display:"flex",gap:12}}>
                {r.income>0&&<span style={{color:"#4ade80",fontSize:12,fontFamily:"monospace"}}>+{fmt(r.income)}</span>}
                {r.expense>0&&<span style={{color:"#f87171",fontSize:12,fontFamily:"monospace"}}>-{fmt(r.expense)}</span>}
              </div>
            </div>
            {r.txs.map(t=>{
              const allCats=[...data.personal.categories,...data.agency.categories];
              const cat=allCats.find(c=>c.id===t.categoryId)||{icon:"📦",name:t.categoryId};
              return(
                <div key={t.id} style={{display:"flex",gap:8,marginTop:4,paddingLeft:16}}>
                  <span style={{fontSize:14}}>{cat.icon}</span>
                  <span style={{color:"#64748b",fontSize:11}}>{t.description||cat.name}</span>
                  <span style={{color:t.type==="income"?"#4ade80":"#f87171",fontSize:11,fontFamily:"monospace",marginLeft:"auto"}}>
                    {t.type==="income"?"+":"-"}{fmt(t.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </Card>
    </div>
  );
}

// ── Report ───────────────────────────────────────────────────────
function Report({ data, month }) {
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);
  const pb = calcBalance(data.personal.transactions, month);
  const ab = calcBalance(data.agency.transactions, month);

  const buildCatSummary = (side) => {
    const txs = getMonthTransactions(data[side].transactions, month);
    const byCat = {};
    txs.filter(t=>t.type==="expense").forEach(t=>{ byCat[t.categoryId]=(byCat[t.categoryId]||0)+t.amount; });
    return data[side].categories.map(c=>({ name:c.name, total:byCat[c.id]||0 })).filter(c=>c.total>0).sort((a,b)=>b.total-a.total);
  };

  const generateReport = async () => {
    setLoading(true);
    const pCats = buildCatSummary("personal");
    const aCats = buildCatSummary("agency");
    const ANTHROPIC_API_KEY = process.env.REACT_APP_ANTHROPIC_KEY;
    const prompt = `Analise os dados financeiros abaixo e gere um relatório em português com: diagnóstico geral, top 3 problemas, onde reduzir gastos, recomendações imediatas e de médio prazo.

PESSOAL: Receita R$${pb.income.toFixed(0)}, Gastos R$${pb.expense.toFixed(0)}, Saldo R$${pb.net.toFixed(0)}
Categorias: ${pCats.map(c=>`${c.name}:R$${c.total.toFixed(0)}`).join(", ")||"sem lançamentos"}

AGÊNCIA: Receita R$${ab.income.toFixed(0)}, Gastos R$${ab.expense.toFixed(0)}, Saldo R$${ab.net.toFixed(0)}
Categorias: ${aCats.map(c=>`${c.name}:R$${c.total.toFixed(0)}`).join(", ")||"sem lançamentos"}

Contexto: Agência fatura ~R$50k/mês. Salário prefeitura R$3.544+R$800 ticket. Gastos pessoais fixos superam renda pessoal. Use emojis, seja direto. Máx 400 palavras.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json","x-api-key":ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:800,messages:[{role:"user",content:prompt}]})
      });
      const d = await response.json();
      setReport(d.content?.[0]?.text||"Erro ao gerar relatório.");
    } catch(e) {
      setReport("Erro ao conectar com a IA. Tente novamente.");
    }
    setLoading(false);
  };

  return (
    <div style={{padding:16,display:"flex",flexDirection:"column",gap:14}}>
      <div style={{color:"#e2e8f0",fontSize:18,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>🎯 Relatório Inteligente</div>
      <div style={{display:"flex",gap:10}}>
        <StatCard icon="👤" label="Saldo Pessoal" value={fmt(pb.net)} color={pb.net>=0?"#4ade80":"#f87171"} />
        <StatCard icon="🏢" label="Saldo Agência" value={fmt(ab.net)} color={ab.net>=0?"#4ade80":"#f87171"} />
      </div>
      <button onClick={generateReport} disabled={loading} style={{...btnStyle("#a78bfa"),padding:"14px",fontSize:15}}>
        {loading?"Analisando seus dados...":"🤖 Gerar Análise com IA"}
      </button>
      {report && (
        <Card style={{borderColor:"#a78bfa"}}>
          <div style={{color:"#e2e8f0",fontSize:14,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{report}</div>
        </Card>
      )}
    </div>
  );
}

// ── Chat ─────────────────────────────────────────────────────────
function Chat({ data, month, onUpdate }) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(data.chatHistory||[]);
  const [streaming, setStreaming] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const dataRef = useRef(data);
  useEffect(()=>{ dataRef.current = data; },[data]);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[messages,streaming]);

  const sendMessage = async () => {
    if(!input.trim()||loading) return;
    const userMsg = { role:"user", content:input };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setInput("");
    setLoading(true);
    setStreaming("");

    const currentData = dataRef.current;
    const ANTHROPIC_API_KEY = process.env.REACT_APP_ANTHROPIC_KEY;
    const systemPrompt = `Você é o "Contador IA" de Ivan. Quando ele mencionar gastos, identifique valores, categorias e se é pessoal ou agência.

Categorias PESSOAL: ${currentData.personal.categories.map(c=>`${c.id}:${c.name}`).join(", ")}
Categorias AGÊNCIA: ${currentData.agency.categories.map(c=>`${c.id}:${c.name}`).join(", ")}

Responda com mensagem amigável em português. Se houver transações, adicione AO FINAL:
<transactions>[{"type":"expense","amount":77.14,"categoryId":"mounjaro","description":"Farmácia","date":"${today.toISOString().split("T")[0]}","side":"personal"}]</transactions>
Se precisar criar categoria:
<newCategories>[{"id":"cat_farmacia","name":"Farmácia","icon":"💊","color":"#c084fc","side":"personal"}]</newCategories>

Saldo pessoal: R$${calcBalance(currentData.personal.transactions,month).net.toFixed(0)}, Agência: R$${calcBalance(currentData.agency.transactions,month).net.toFixed(0)}`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{"Content-Type":"application/json","x-api-key":ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:800,stream:true,system:systemPrompt,messages:newMsgs.slice(-8)})
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while(true) {
        const { done, value } = await reader.read();
        if(done) break;
        const lines = decoder.decode(value).split("\n").filter(l=>l.startsWith("data:"));
        for(const line of lines) {
          try {
            const json = JSON.parse(line.slice(5));
            if(json.type==="content_block_delta"&&json.delta?.text) {
              fullText += json.delta.text;
              setStreaming(fullText.replace(/<transactions>[\s\S]*/,"").replace(/<newCategories>[\s\S]*/,"").trim());
            }
          } catch{}
        }
      }

      const txMatch = fullText.match(/<transactions>([\s\S]*?)<\/transactions>/);
      const catMatch = fullText.match(/<newCategories>([\s\S]*?)<\/newCategories>/);
      const cleanMsg = fullText.replace(/<transactions>[\s\S]*?<\/transactions>/g,"").replace(/<newCategories>[\s\S]*?<\/newCategories>/g,"").trim();

      let updatedData = { ...currentData };
      if(catMatch) {
        try {
          JSON.parse(catMatch[1].trim()).forEach(nc=>{
            const side=nc.side||"personal";
            const cat={id:nc.id+"_"+Date.now(),name:nc.name,icon:nc.icon||"📦",color:nc.color||"#64748b"};
            updatedData[side]={...updatedData[side],categories:[...updatedData[side].categories,cat]};
          });
        } catch{}
      }
      if(txMatch) {
        try {
          JSON.parse(txMatch[1].trim()).forEach(t=>{
            const side=t.side||"personal";
            const tx={id:"tx_"+Date.now()+"_"+Math.random(),type:t.type||"expense",amount:parseFloat(t.amount),categoryId:t.categoryId,description:t.description||"",date:t.date||today.toISOString().split("T")[0]};
            updatedData[side]={...updatedData[side],transactions:[...updatedData[side].transactions,tx]};
          });
        } catch{}
      }

      const finalMsgs = [...newMsgs, {role:"assistant",content:cleanMsg}];
      setMessages(finalMsgs);
      setStreaming("");
      updatedData.chatHistory = finalMsgs.slice(-30);
      onUpdate(updatedData);
    } catch(e) {
      setMessages([...newMsgs, {role:"assistant",content:"Desculpe, tive um problema. Tente novamente."}]);
      setStreaming("");
    }
    setLoading(false);
  };

  return (
    <div style={{display:"flex",flexDirection:"column",height:"calc(100vh - 120px)"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid #1e2d4a",background:"#0d1425"}}>
        <div style={{color:"#e2e8f0",fontSize:16,fontWeight:700,fontFamily:"'DM Sans',sans-serif"}}>🤖 Seu Contador IA</div>
        <div style={{color:"#475569",fontSize:12}}>Fale naturalmente sobre seus gastos</div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:16,display:"flex",flexDirection:"column",gap:12}}>
        {messages.length===0&&!streaming&&(
          <div style={{textAlign:"center",padding:32}}>
            <div style={{fontSize:48,marginBottom:12}}>🤖</div>
            <div style={{color:"#cbd5e1",fontSize:15,marginBottom:8}}>Olá, Ivan! Sou seu Contador IA.</div>
            <div style={{color:"#64748b",fontSize:13,lineHeight:1.6}}>
              Me fale sobre seus gastos naturalmente.<br/>
              <em>"Fui na farmácia e gastei R$ 77,14 e na padaria R$ 23,47"</em>
            </div>
          </div>
        )}
        {messages.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
            <div style={{maxWidth:"85%",padding:"10px 14px",borderRadius:16,background:m.role==="user"?"#1e3a5f":"#0d1425",border:m.role==="user"?"none":"1px solid #1e2d4a",color:"#e2e8f0",fontSize:14,lineHeight:1.6,borderBottomRightRadius:m.role==="user"?4:16,borderBottomLeftRadius:m.role==="assistant"?4:16}}>
              {m.content}
            </div>
          </div>
        ))}
        {streaming&&(
          <div style={{display:"flex",justifyContent:"flex-start"}}>
            <div style={{maxWidth:"85%",padding:"10px 14px",borderRadius:16,borderBottomLeftRadius:4,background:"#0d1425",border:"1px solid #1e2d4a",color:"#e2e8f0",fontSize:14,lineHeight:1.6}}>
              {streaming}<span style={{display:"inline-block",width:8,height:14,background:"#38bdf8",marginLeft:2,borderRadius:2,animation:"blink 1s infinite"}}/>
            </div>
          </div>
        )}
        {loading&&!streaming&&(
          <div style={{display:"flex",justifyContent:"flex-start"}}>
            <div style={{background:"#0d1425",border:"1px solid #1e2d4a",borderRadius:16,borderBottomLeftRadius:4,padding:"10px 14px"}}>
              <span style={{display:"inline-flex",gap:4}}>
                {[0,1,2].map(i=><span key={i} style={{width:6,height:6,borderRadius:"50%",background:"#38bdf8",animation:`bounce 1s ${i*0.2}s infinite`}}/>)}
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
      <div style={{padding:12,borderTop:"1px solid #1e2d4a",background:"#0d1425",display:"flex",gap:8}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&sendMessage()} placeholder="Ex: Gastei R$ 50 na farmácia..." style={{...inputStyle,flex:1,margin:0}}/>
        <button onClick={sendMessage} disabled={loading||!input.trim()} style={{...btnStyle("#38bdf8"),padding:"10px 16px",flexShrink:0}}>➤</button>
      </div>
    </div>
  );
}

// ── Month Picker ─────────────────────────────────────────────────
function MonthPicker({ month, onChange }) {
  const months = [];
  for(let i=-2;i<=2;i++){
    const d = new Date(today.getFullYear(),today.getMonth()+i,1);
    const m = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
    months.push(m);
  }
  return (
    <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 16px",background:"#0a0f1e",borderBottom:"1px solid #1e2d4a",overflowX:"auto"}}>
      {months.map(m=>(
        <button key={m} onClick={()=>onChange(m)} style={{...btnStyle(m===month?"#38bdf8":"#1e2d4a"),padding:"6px 12px",fontSize:12,flexShrink:0,background:m===month?"#38bdf820":"transparent"}}>
          {monthLabel(m)}
        </button>
      ))}
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [month, setMonth] = useState(currentMonth);

  useEffect(()=>{
    load().then(d=>setData(d||getInitialData()));
  },[]);

  const handleUpdate = async (newData) => {
    setData(newData);
    await save(newData);
  };

  if(!data) return <Loader />;

  const showMonthPicker = ["dashboard","personal","agency","cashflow","report"].includes(tab);

  return (
    <div style={{background:"#0a0f1e",minHeight:"100vh",color:"#e2e8f0",maxWidth:600,margin:"0 auto",display:"flex",flexDirection:"column"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700&display=swap');
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-track{background:#0a0f1e}
        ::-webkit-scrollbar-thumb{background:#1e2d4a;border-radius:2px}
        input::placeholder{color:#475569}
        input,select{outline:none}
        button:hover{opacity:0.85}
      `}</style>
      <div style={{padding:"16px 16px 12px",background:"#0a0f1e",borderBottom:"1px solid #1e2d4a",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontSize:20,fontWeight:700,fontFamily:"'DM Sans',sans-serif",color:"#e2e8f0"}}>💼 Financeiro</div>
          <div style={{fontSize:12,color:"#475569"}}>Ivan — Pessoal & Agência</div>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:11,color:"#38bdf8",fontFamily:"monospace"}}>{monthLabel(month)}</div>
          <div style={{fontSize:11,color:"#475569"}}>Hoje, dia {today.getDate()}</div>
        </div>
      </div>
      {showMonthPicker&&<MonthPicker month={month} onChange={setMonth}/>}
      <div style={{flex:1,overflowY:"auto"}}>
        {tab==="dashboard"&&<Dashboard data={data} month={month}/>}
        {tab==="personal"&&<FinancePanel side="personal" data={data} month={month} onUpdate={handleUpdate}/>}
        {tab==="agency"&&<FinancePanel side="agency" data={data} month={month} onUpdate={handleUpdate}/>}
        {tab==="cashflow"&&<CashFlow data={data} month={month}/>}
        {tab==="report"&&<Report data={data} month={month}/>}
        {tab==="chat"&&<Chat data={data} month={month} onUpdate={handleUpdate}/>}
      </div>
      <TabBar active={tab} onChange={setTab}/>
    </div>
  );
}
