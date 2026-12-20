export const categories=['Petites culottes','Culottes','Grosses culottes','T-shirts','Manches longues','Pantalons','Petites jupes','Grandes jupes','Autres articles'];
const DB='abloni-to';
export function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('records',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function getAll(){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('records');const r=tx.objectStore('records').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.oncomplete=()=>db.close()})}
export async function put(record){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').put(record);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)})}
export async function remove(id){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');tx.objectStore('records').delete(id);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)})}
export async function restore(records){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction('records','readwrite');const s=tx.objectStore('records');s.clear();for(const r of records)s.put(r);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)})}
export const sum=xs=>xs.reduce((a,b)=>a+Number(b||0),0);
export const saleTotal=r=>sum((r.items||[]).map(i=>i.quantity*i.price));
export const purchaseGoods=r=>sum((r.items||[]).map(i=>i.quantity*i.price));
export const purchaseFees=r=>sum((r.fees||[]).map(i=>i.amount));
export const amount=r=>r.type==='sale'?saleTotal(r):r.type==='purchase'?purchaseGoods(r)+purchaseFees(r):Number(r.amount||0);
export const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lome',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
