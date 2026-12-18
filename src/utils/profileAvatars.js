/**
 * Family role avatar helpers (Mama, Papa, Si Kecil).
 * Custom photos are center-cropped and compressed to lightweight 256x256 JPEGs
 * stored locally in profile.avatars so they render fast and stay private on device.
 */

export const DEFAULT_ROLE_AVATARS = {
  mama: 'illustrations/role-mama.jpg',
  papa: 'illustrations/role-papa.jpg',
  baby: 'illustrations/role-baby.jpg',
};

export function hasCustomRoleAvatar(profile, roleId) {
  const val = profile?.avatars?.[roleId];
  return typeof val === 'string' && val.startsWith('data:image/');
}

export function getRoleAvatarSrc(profile, roleId, baseUrl = import.meta.env.BASE_URL) {
  if (hasCustomRoleAvatar(profile, roleId)) {
    return profile.avatars[roleId];
  }
  const rel = DEFAULT_ROLE_AVATARS[roleId] || DEFAULT_ROLE_AVATARS.mama;
  return `${baseUrl}${rel}`;
}

export function compressAvatarFile(file, size = 256) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Pilih file gambar (JPG, PNG, atau WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file foto.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak dapat diproses.'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          resolve(dataUrl);
        } catch {
          reject(new Error('Gagal mengompres foto profil.'));
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
