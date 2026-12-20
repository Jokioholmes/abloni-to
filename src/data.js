export const categories=['Petites culottes','Culottes','Grosses culottes','T-shirts','Manches longues','Pantalons','Petites jupes','Grandes jupes','Autres articles'];
const DB='abloni-to';
export function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('records',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function getAll(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('records');const r=tx.objectStore('records').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.oncomplete=()=>db.close()})}
export async function put(record){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').put(record);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)})}
export async function remove(id){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').delete(id);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)})}
export async function restore(records){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');const s=tx.objectStore('records');s.clear();for(const r of records)s.put(r);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)})}
export const sum=xs=>xs.reduce((a,b)=>{const n=Number(b);return a+(Number.isFinite(n)?n:0)},0);
const lines=r=>Array.isArray(r?.items)?r.items:[];
const lineTotal=i=>{const q=Number(i?.quantity),p=Number(i?.price);return Number.isFinite(q)&&Number.isFinite(p)?q*p:0};
export const saleTotal=r=>sum(lines(r).map(lineTotal));
export const purchaseGoods=r=>sum(lines(r).map(lineTotal));
export const purchaseFees=r=>sum((Array.isArray(r?.fees)?r.fees:[]).map(i=>Number(i?.amount)||0));
export const amount=r=>r.type==='sale'?saleTotal(r):r.type==='purchase'?purchaseGoods(r)+purchaseFees(r):Number(r?.amount)||0;
const isAmount=v=>v!==undefined&&v!==null&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0;
export function isValidRecord(r){if(!r||typeof r!=='object'||!r.id||!['sale','purchase','expense'].includes(r.type)||!/^\d{4}-\d{2}-\d{2}$/.test(r.date||''))return false;if(r.type==='expense')return isAmount(r.amount);if(!Array.isArray(r.items)||!r.items.length)return false;if(!r.items.every(i=>i&&typeof i.category==='string'&&i.category.length>0&&Number.isSafeInteger(Number(i.quantity))&&Number(i.quantity)>=1&&Number.isSafeInteger(Number(i.price))&&Number(i.price)>=0))return false;if(r.type==='purchase'){if(!isAmount(r.cash))return false;if(r.fees!==undefined&&(!Array.isArray(r.fees)||!r.fees.every(f=>f&&typeof f.name==='string'&&isAmount(f.amount))))return false}return true}
export const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
