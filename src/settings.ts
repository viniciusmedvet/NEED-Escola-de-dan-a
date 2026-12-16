export interface Config {
  tema: 'claro' | 'escuro' | 'espetaculo' | 'sistema';
  fonte: number;          // px
  velocidade: number;     // 0.5 | 0.75 | 1
  repetir: boolean;
  demo3d: boolean;       // Needinha em 3D (false = desenho esquemático, mais econômico)
  idioma: 'original' | 'pt';
  inicial: '' | 'bale' | 'jazz' | 'contemporaneo';
  favoritos: string[];
  recentes: string[];
}

const KEY = 'need-config-v1';
const padrao: Config = {
  tema: 'claro', fonte: 16, velocidade: 1, repetir: true, demo3d: true,
  idioma: 'original', inicial: '', favoritos: [], recentes: []
};

export const config: Config = (() => {
  try { return { ...padrao, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return { ...padrao }; }
})();

export function salvar(): void {
  localStorage.setItem(KEY, JSON.stringify(config));
  aplicar();
}

export function aplicar(): void {
  const root = document.documentElement;
  let tema = config.tema;
  if (tema === 'sistema') tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  root.dataset.theme = tema;
  root.style.setProperty('--fs', `${config.fonte}px`);
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute('content', tema === 'escuro' ? '#0f150d' : tema === 'espetaculo' ? '#170b2e' : '#4F7B1C');
}

export function alternarFavorito(id: string): boolean {
  const i = config.favoritos.indexOf(id);
  if (i >= 0) config.favoritos.splice(i, 1); else config.favoritos.unshift(id);
  salvar();
  return i < 0;
}

export function registrarRecente(id: string): void {
  config.recentes = [id, ...config.recentes.filter(r => r !== id)].slice(0, 8);
  salvar();
}

export function limparDados(): void {
  config.favoritos = []; config.recentes = [];
  salvar();
}
