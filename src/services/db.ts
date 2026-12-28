import type { BusinessRecord } from '../types/record';

// Nom, version et magasin identiques à la première version : ne pas les changer
// sans migration, sinon les opérations déjà saisies deviennent invisibles.
const DB_NAME = 'abloni-to';
const STORE = 'records';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function transaction<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | undefined> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = database.transaction(STORE, mode);
    let request: IDBRequest<T> | void;
    tx.oncomplete = () => {
      database.close();
      resolve(request ? request.result : undefined);
    };
    // onabort couvre aussi le stockage plein, que onerror ne signale pas toujours.
    tx.onabort = () => {
      database.close();
      reject(tx.error);
    };
    try {
      request = run(tx.objectStore(STORE));
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}

export const getRecords = async (): Promise<BusinessRecord[]> =>
  (await transaction<BusinessRecord[]>('readonly', (store) => store.getAll())) ?? [];

export const saveRecord = async (record: BusinessRecord): Promise<void> => {
  await transaction('readwrite', (store) => void store.put(record));
};

export const deleteRecord = async (id: string): Promise<void> => {
  await transaction('readwrite', (store) => void store.delete(id));
};

export const replaceRecords = async (records: BusinessRecord[]): Promise<void> => {
  await transaction('readwrite', (store) => {
    store.clear();
    records.forEach((record) => store.put(record));
  });
};
