const DATABASE_NAME = "hokkien-story-game";
const DATABASE_VERSION = 1;
const STORE_NAME = "player-data";

type StoredValue<T> = { key: string; value: T };

export function openPlayerDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("無法開啟本機遊戲資料。"));
  });
}

export async function getOrCreateStoredValue<T>(key: string, create: () => T): Promise<T> {
  const database = await openPlayerDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key) as IDBRequest<StoredValue<T> | undefined>;
      let value: T | undefined;

      request.onsuccess = () => {
        value = request.result?.value ?? create();
        if (!request.result) store.put({ key, value } satisfies StoredValue<T>);
      };

      request.onerror = () => reject(request.error ?? new Error("無法讀取本機遊戲資料。"));
      transaction.oncomplete = () => {
        if (value !== undefined) resolve(value);
      };
      transaction.onerror = () => reject(transaction.error ?? new Error("無法保存本機遊戲資料。"));
      transaction.onabort = () => reject(transaction.error ?? new Error("本機遊戲資料保存已取消。"));
    });
  } finally {
    database.close();
  }
}

export async function readStoredValue<T>(key: string): Promise<T | undefined> {
  const database = await openPlayerDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(key) as IDBRequest<StoredValue<T> | undefined>;
      request.onsuccess = () => resolve(request.result?.value);
      request.onerror = () => reject(request.error ?? new Error("無法讀取本機遊戲資料。"));
    });
  } finally {
    database.close();
  }
}

export async function readStoredValues<T>(keyPrefix: string): Promise<T[]> {
  const database = await openPlayerDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).getAll() as IDBRequest<Array<StoredValue<T>>>;
      request.onsuccess = () => resolve(
        request.result.filter((record) => record.key.startsWith(keyPrefix)).map((record) => record.value),
      );
      request.onerror = () => reject(request.error ?? new Error("無法讀取本機遊戲資料。"));
    });
  } finally {
    database.close();
  }
}

export async function writeStoredValue<T>(key: string, value: T): Promise<void> {
  const database = await openPlayerDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).put({ key, value } satisfies StoredValue<T>);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("無法保存本機遊戲資料。"));
      transaction.onabort = () => reject(transaction.error ?? new Error("本機遊戲資料保存已取消。"));
    });
  } finally {
    database.close();
  }
}

export async function updateStoredValue<T>(
  key: string,
  create: () => T,
  update: (current: T) => T,
): Promise<T> {
  const database = await openPlayerDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key) as IDBRequest<StoredValue<T> | undefined>;
      let value: T | undefined;

      request.onsuccess = () => {
        const current = request.result?.value ?? create();
        value = update(current);
        store.put({ key, value } satisfies StoredValue<T>);
      };
      request.onerror = () => reject(request.error ?? new Error("無法讀取本機遊戲資料。"));
      transaction.oncomplete = () => {
        if (value !== undefined) resolve(value);
      };
      transaction.onerror = () => reject(transaction.error ?? new Error("無法保存本機遊戲資料。"));
      transaction.onabort = () => reject(transaction.error ?? new Error("本機遊戲資料更新已取消。"));
    });
  } finally {
    database.close();
  }
}
