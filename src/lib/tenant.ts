// ── URLs desde variables de entorno ──
const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:5000';
const PANEL_URL = import.meta.env.PUBLIC_PANEL_URL || 'http://localhost:5173';
const LANDING_URL = import.meta.env.PUBLIC_LANDING_URL || 'http://localhost:4321';
const DOMAIN = import.meta.env.PUBLIC_DOMAIN || 'localhost';
const ENV = import.meta.env.PUBLIC_ENV || 'development';

export interface TenantTheme {
  primary: string;
  secondary: string;
  accent: string;
}

export interface TenantLanding {
  template: string;
  title: string;
  subtitle: string;
  theme: TenantTheme;
  sections: string[];
}

export interface TenantConfig {
  id: string;
  name: string;
  subdomain: string;
  landing: TenantLanding;
}

export function resolveTenantParam(request: Request): string {
  // 1. Query param
  const url = new URL(request.url);
  const queryTenant = url.searchParams.get('tenant');
  if (queryTenant) return queryTenant.toLowerCase();

  // 2. Subdominio (producción)
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .split(':')[0];
  if (DOMAIN !== 'localhost' && host.endsWith(`.${DOMAIN}`)) {
    return host.replace(`.${DOMAIN}`, '');
  }

  return 'default';
}

export async function getTenantConfig(request: Request): Promise<TenantConfig> {
  const tenant = resolveTenantParam(request);

  try {
    // En SSR (servidor), siempre usamos la URL interna del API
    const internalApiUrl = import.meta.env.INTERNAL_API_URL || API_URL;
    const res = await fetch(`${internalApiUrl}/api/tenant/config?tenant=${tenant}`);
    if (res.ok) return await res.json();
  } catch (e) {
    console.error('API no disponible:', e);
  }

  return {
    id: tenant,
    name: tenant,
    subdomain: tenant,
    landing: {
      template: 'default',
      title: `Bienvenido - ${tenant}`,
      subtitle: '⚠️ API no disponible. ¿Está corriendo?',
      theme: { primary: '#ef4444', secondary: '#1f2937', accent: '#f3f4f6' },
      sections: ['hero'],
    },
  };
}

// ── Helpers para generar URLs correctas ──
export function getPanelUrl(tenant: string): string {
  if (ENV === 'production' && tenant !== 'default') {
    return `https://${tenant}.${DOMAIN}/app/`;
  }
  if (ENV === 'production') {
    return `https://${DOMAIN}/app/`;
  }
  // Local
  const base = PANEL_URL;
  return tenant === 'default' ? `${base}/app/` : `${base}/app/?tenant=${tenant}`;
}

export function getLandingUrl(tenant: string): string {
  if (ENV === 'production' && tenant !== 'default') {
    return `https://${tenant}.${DOMAIN}/`;
  }
  if (ENV === 'production') {
    return `https://${DOMAIN}/`;
  }
  // Local
  return tenant === 'default' ? `${LANDING_URL}/` : `${LANDING_URL}/?tenant=${tenant}`;
}

export function getApiUrl(): string {
  return API_URL;
}

export function getEnvInfo() {
  return { API_URL, PANEL_URL, LANDING_URL, DOMAIN, ENV };
}