import { getSupabase, isSupabaseConfigured, getSession } from './supabaseClient';

const DB_NAME = 'bumilceria_media';
const DB_VERSION = 1;
const STORE_NAME = 'usg_images';
const BUCKET_NAME = 'usg-scans';

async function getAuthenticatedMediaUserId() {
  try {
    const { data } = await getSession();
    if (data?.session?.user?.id) {
      return data.session.user.id;
    }
  } catch {
    // Offline or guest mode keeps media strictly in IndexedDB
  }
  return null;
}

function openMediaDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia di browser ini.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Gagal membuka penyimpanan media lokal.'));
  });
}

async function saveLocalUsgBlob(recordId, blob) {
  if (!recordId || !blob) return;
  try {
    const db = await openMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({ id: recordId, blob, updatedAt: new Date().toISOString() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // IndexedDB may be blocked in private browsing; ignore gracefully
  }
}

async function getLocalUsgBlob(recordId) {
  if (!recordId) return null;
  try {
    const db = await openMediaDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(recordId);
      req.onsuccess = () => resolve(req.result?.blob || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function deleteLocalUsgBlob(recordId) {
  if (!recordId) return;
  try {
    const db = await openMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(recordId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore cleanup errors
  }
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gagal membaca berkas gambar USG.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal mengonversi gambar untuk pemindaian AI.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Compress uploaded USG photo on-device to WebP (max 1400px, quality 0.82).
 * Falls back to JPEG only if the browser cannot encode WebP.
 */
export async function compressImageToWebP(file, { maxDimension = 1400, quality = 0.82 } = {}) {
  if (!file) {
    throw new Error('Silakan pilih foto USG terlebih dahulu.');
  }
  const img = await loadImageElement(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxDimension / Math.max(srcW, srcH, 1));
  const targetW = Math.max(1, Math.round(srcW * scale));
  const targetH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung pemrosesan gambar kanvas.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  let blob = await canvasToBlob(canvas, 'image/webp', quality);
  if (!blob || blob.type !== 'image/webp') {
    blob = await canvasToBlob(canvas, 'image/jpeg', quality);
  }
  if (!blob) {
    throw new Error('Gagal mengompresi gambar USG.');
  }

  const dataUrl = await blobToDataUrl(blob);
  return {
    blob,
    mimeType: blob.type || 'image/webp',
    dataUrl,
    width: targetW,
    height: targetH,
    originalBytes: file.size || 0,
    compressedBytes: blob.size,
  };
}

/**
 * Save compressed USG photo locally in IndexedDB and upload to private Supabase bucket when configured.
 */
export async function uploadUsgImage(blob, recordId) {
  if (!blob || !recordId) {
    return { imagePath: '', uploadedToCloud: false, error: null };
  }

  await saveLocalUsgBlob(recordId, blob);

  if (!isSupabaseConfigured) {
    return { imagePath: '', uploadedToCloud: false, error: null };
  }

  const supabase = getSupabase();
  if (!supabase) {
    return { imagePath: '', uploadedToCloud: false, error: null };
  }

  try {
    const userId = await getAuthenticatedMediaUserId();
    if (!userId) {
      return { imagePath: '', uploadedToCloud: false, error: null };
    }
    const ext = blob.type === 'image/jpeg' ? 'jpg' : 'webp';
    const path = `${userId}/${recordId}.${ext}`;
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, blob, {
        contentType: blob.type || 'image/webp',
        upsert: true,
      });

    if (error) {
      return {
        imagePath: '',
        uploadedToCloud: false,
        error: `Foto tersimpan lokal, namun unggah cloud gagal: ${error.message}`,
      };
    }

    return { imagePath: path, uploadedToCloud: true, error: null };
  } catch (err) {
    return {
      imagePath: '',
      uploadedToCloud: false,
      error: `Foto tersimpan lokal, namun unggah cloud gagal: ${err.message}`,
    };
  }
}

/**
 * Resolve preview URL from IndexedDB first, or a 1-hour signed Supabase Storage URL.
 */
export async function getUsgImageUrl(imagePath, recordId) {
  const localBlob = await getLocalUsgBlob(recordId);
  if (localBlob) {
    return { url: URL.createObjectURL(localBlob), isObjectUrl: true };
  }

  if (!imagePath || !isSupabaseConfigured) {
    return { url: '', isObjectUrl: false };
  }

  const supabase = getSupabase();
  if (!supabase) {
    return { url: '', isObjectUrl: false };
  }

  try {
    const userId = await getAuthenticatedMediaUserId();
    if (!userId) {
      return { url: '', isObjectUrl: false };
    }
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(imagePath, 3600);
    if (error || !data?.signedUrl) {
      return { url: '', isObjectUrl: false };
    }
    return { url: data.signedUrl, isObjectUrl: false };
  } catch {
    return { url: '', isObjectUrl: false };
  }
}

/**
 * Delete cached local blob and remote Supabase Storage object for a removed USG record.
 */
export async function deleteUsgImage(imagePath, recordId) {
  await deleteLocalUsgBlob(recordId);
  if (!imagePath || !isSupabaseConfigured) return;

  const supabase = getSupabase();
  if (!supabase) return;

  try {
    const userId = await getAuthenticatedMediaUserId();
    if (!userId) return;
    await supabase.storage.from(BUCKET_NAME).remove([imagePath]);
  } catch {
    // Ignore storage delete errors during record cleanup
  }
}
