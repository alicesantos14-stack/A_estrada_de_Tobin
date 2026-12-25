import { ExpressionId, MarkType } from './types';

export const EXPRESSION_LABEL: Record<ExpressionId, string> = {
  neutral: 'sereno',
  happy: 'sorridente',
  sad: 'melancólico',
  angry: 'indignado',
  surprised: 'surpreso',
  mysterious: 'enigmático',
  stern: 'severo',
};

/**
 * Dynamically detects the most fitting facial expression from the current line
 * of Portuguese dialogue, so characters visibly change expression as they speak.
 */
export function detectExpressionFromText(
  visibleText: string,
  fullText: string,
  mode: 'prop' | 'npc' | 'inquiry' | 'outcome' | 'return',
  outcomeMark?: MarkType
): ExpressionId {
  // Inspect the latest sentence currently being spoken for live mid-dialogue shifts
  const sample = (visibleText.length > 18 ? visibleText.slice(-140) : fullText.slice(0, 140))
    .toLowerCase();

  if (mode === 'outcome') {
    if (outcomeMark === 'surprise') return 'surprised';
    if (outcomeMark === 'shadow') {
      if (/(raiva|grit|tirano|guerra|chicote|humilh|chamusc|fúria|furios)/.test(sample)) {
        return 'angry';
      }
      if (/(chor|trist|magoad|frio|arrepend|pesou|lágrima|nó na garganta)/.test(sample)) {
        return 'sad';
      }
      return 'stern';
    }
    if (outcomeMark === 'key') {
      if (/(sorr|riu|abraç|aquec|pão|alív|livre|luz|bela|firme|esperou|pronto|quente|amigo)/.test(sample)) {
        return 'happy';
      }
    }
  }

  // Surprise & eccentric humor cues
  if (
    /(abóbora|galinha|cebola|linguiça|casamento|vassoura|ópera|eclipse|soluço|bigode|chiqueiro|santa|santo|desmaiada|!{1,})/.test(sample) &&
    !/(pare|silêncio|frio|corra|foge)/.test(sample)
  ) {
    if (/(riu|sorri|rindo|alegre|aplaud|danç)/.test(sample)) return 'happy';
    return 'surprised';
  }

  // Sad / melancholic cues
  if (/(chor|lágrim|saudad|trist|mãe|frio|sozinh|perd|morreu|fome|machucad|assustad|medo|nó na garganta|arrepend|pesou|cinza|esquec|calad|magoad)/.test(sample)) {
    return 'sad';
  }

  // Angry / tense cues
  if (/(tirano|guerra|chicote|raiva|zangad|humilh|corrente|dívida|rouba|mente|raio|fogo|grit|odiei|bater|armas|espad)/.test(sample)) {
    return 'angry';
  }

  // Stern / authoritative cues
  if (/(viajante sem papel|sem licença|não passa|sempre foi|quem hesita|culpa|tribunal|julgament|lei|deve-me|ordem|sombra)/.test(sample)) {
    return 'stern';
  }

  // Warm / happy cues
  if (/(sorr|riu|rindo|abraç|pão|sopa|calor|luz|estrelas|amigo|forças|agradec|flores|girass|sol |danç|paz|livre)/.test(sample)) {
    return 'happy';
  }

  // Mysterious / enigmatic cues
  if (/(segred|silênc|névoa|neblina|noite|porta|fech|chave|78|figuras|destino|estranh|sussurr|olhar|sabe|talvez|pergunta|\?)/.test(sample)) {
    return 'mysterious';
  }

  return 'neutral';
}
