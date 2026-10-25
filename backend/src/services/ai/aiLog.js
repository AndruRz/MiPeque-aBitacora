const stamp = () => new Date().toISOString().slice(11, 19);

export const aiLog = (message) => console.log(`[ai ${stamp()}] ${message}`);
export const aiWarn = (message) => console.warn(`[ai ${stamp()}] ${message}`);
