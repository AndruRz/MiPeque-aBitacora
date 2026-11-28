// Revisa que la configuración de Android sea coherente ANTES de compilar.
// Un desajuste aquí (paquete distinto al de Firebase, google-services.json en otra carpeta...)
// hace que la app se cierre sola al abrirla o al activar las notificaciones.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', 'frontend');
const problems = [];
const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : null);

const capacitor = JSON.parse(read(join(root, 'capacitor.config.json')) ?? '{}');
const appId = capacitor.appId;
if (!appId) problems.push('capacitor.config.json no tiene appId.');

const gradle = read(join(root, 'android/app/build.gradle')) ?? '';
const applicationId = gradle.match(/applicationId\s+"([^"]+)"/)?.[1];
const namespace = gradle.match(/namespace\s*=\s*"([^"]+)"/)?.[1];
if (applicationId !== appId) problems.push(`applicationId (${applicationId}) no coincide con appId de Capacitor (${appId}).`);
if (namespace !== appId) problems.push(`namespace (${namespace}) no coincide con appId de Capacitor (${appId}).`);

const services = read(join(root, 'android/app/google-services.json'));
if (!services) {
  problems.push('Falta frontend/android/app/google-services.json (debe estar dentro de android/app/, no en android/).');
} else {
  const packages = (JSON.parse(services).client ?? []).map((c) => c.client_info?.android_client_info?.package_name);
  if (!packages.includes(appId)) problems.push(`google-services.json registra ${packages.join(', ')} pero la app es ${appId}.`);
}
if (existsSync(join(root, 'android/google-services.json'))) {
  problems.push('Hay un google-services.json suelto en frontend/android/; solo debe existir el de android/app/.');
}

const activity = read(join(root, 'android/app/src/main/java', ...(appId ?? '').split('.'), 'MainActivity.java'));
if (!activity) problems.push(`No existe MainActivity.java en la carpeta del paquete ${appId}.`);
else if (!activity.includes(`package ${appId};`)) problems.push(`MainActivity.java no declara "package ${appId};".`);

const strings = read(join(root, 'android/app/src/main/res/values/strings.xml')) ?? '';
if (!strings.includes(`>${appId}<`)) problems.push(`strings.xml no usa ${appId} en package_name / custom_url_scheme.`);

if (problems.length) {
  console.error('Revisión de Android: HAY PROBLEMAS\n' + problems.map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log(`Revisión de Android: todo coherente (${appId}).`);
