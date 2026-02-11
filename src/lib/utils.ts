export function isModuleUnlocked(
  moduleId: number,
  completedModules: number[]
): boolean {
  if (moduleId === 1) return true;
  return completedModules.includes(moduleId - 1);
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Strip the data URL prefix to get raw base64
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
}
