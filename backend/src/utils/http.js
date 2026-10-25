/** Formato de respuesta uniforme: { ok: true, data } */
export const sendOk = (res, data, status = 200) => res.status(status).json({ ok: true, data });
