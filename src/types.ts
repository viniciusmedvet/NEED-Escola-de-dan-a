import type { Anim } from './boneco';

export type ModalidadeId = 'bale' | 'jazz' | 'contemporaneo';

export interface Fase { t: string; txt: string }

export interface VideoYT {
  yt: string;          // id do vídeo no YouTube
  ini?: number;        // segundo inicial do trecho do passo
  fim?: number;        // segundo final
  canal?: string;
  titulo?: string;
  status?: 'ok' | 'duvidoso' | 'pendente';
}

export interface Passo {
  id: string;
  nome: string;
  pt?: string;          // tradução / significado
  pron?: string;        // pronúncia aproximada
  nivel: 'iniciante' | 'intermediário' | 'avançado';
  cat: string;
  sin?: string[];       // sinônimos e grafias alternativas
  desc: string;         // descrição didática
  fases?: Fase[];       // preparação → execução → finalização
  tecnica?: string[];   // pontos técnicos
  erros?: string[];     // erros comuns
  dif?: string;         // como diferenciar de passos parecidos
  fontes?: string[];    // chaves de Modalidade.fontes
  video?: VideoYT | null;
  video_escola?: string | null; // URL de vídeo próprio da escola (prioridade)
  anim?: Anim;          // demonstração animada do professor (quadros-chave)
}

export interface Modalidade {
  id: ModalidadeId;
  nome: string;
  slogan: string;
  professor: { nome: string; figurino: string };
  fontes: Record<string, { titulo: string; url: string }>;
  passos: Passo[];
}
