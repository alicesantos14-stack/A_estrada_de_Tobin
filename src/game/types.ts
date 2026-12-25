export type MarkType = 'key' | 'shadow' | 'surprise';

export type ItemId =
  | 'broto_bran'
  | 'pagina_livro'
  | 'pao_florencia'
  | 'fivela_brunilda'
  | 'lanterna_ansel'
  | 'frasco_estela';

export type MemoryId =
  | 'florencia_magoada'
  | 'castor_ofendido'
  | 'castor_aliado'
  | 'irmaos_frio_gratos'
  | 'ivo_grato'
  | 'marga_calada'
  | 'nevoal_tem_luz'
  | 'morvan_ferido'
  | 'barao_caiu'
  | 'sabe_o_que_deixou'
  | 'pedro_amigo'
  | 'fuga_sozinho_barao';

export type RouteType = 'estrada' | 'fundavale' | 'barao';

export type EndingId =
  | 'rei_tan_tans'
  | 'leitor_caminhos'
  | 'botas_barao'
  | 'eterno_viajante'
  | 'sapateiro_fundavale'
  | 'gaveta'
  | 'pergunta_sem_resposta';

export type ExpressionId =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'mysterious'
  | 'stern';

export type PortraitId =
  | 'tobin'
  | 'migalha'
  | 'guarda'
  | 'fidalgo'
  | 'morvan'
  | 'serafina'
  | 'florencia'
  | 'castor'
  | 'benedito'
  | 'rosalina'
  | 'brunilda'
  | 'alba'
  | 'ansel'
  | 'fortuna'
  | 'verena'
  | 'simao'
  | 'ceifeiro'
  | 'celina'
  | 'barao'
  | 'torre'
  | 'estela'
  | 'nevoal'
  | 'solana'
  | 'gabriela'
  | 'dancarina';

export type WeatherType =
  | 'none'
  | 'mist'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'leaves'
  | 'fireflies'
  | 'sunbeams'
  | 'ashes';

export type SceneNodeId =
  | 'prologue'
  | 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7'
  | 'ch8' | 'ch9' | 'ch10' | 'ch11' | 'ch12' | 'ch13' | 'ch14'
  | 'ch15' | 'ch16' | 'ch17' | 'ch18' | 'ch19' | 'ch20' | 'ch21'
  | 'branch_fundavale_carta'
  | 'branch_fundavale_inverno'
  | 'branch_barao_hospede'
  | 'branch_barao_fuga'
  | 'branch_barao_torre'
  | 'return_castor'
  | 'return_pomar'
  | 'return_morvan'
  | 'morvan_table';

export interface ItemMeta {
  id: ItemId;
  name: string;
  shortDesc: string;
  origin: string;
  symbol: 'sprout' | 'page' | 'bread' | 'buckle' | 'lantern' | 'flask';
}

export interface MemoryMeta {
  id: MemoryId;
  label: string;
  effectHint: string;
  tone: 'light' | 'dark' | 'neutral';
}

export interface ChoiceOption {
  letter: 'A' | 'B' | 'C' | 'D' | 'E';
  label: string;
  requiresItem?: ItemId;
  mark?: MarkType;
  markCount?: number;
  outcomeText: string;
  gainItem?: ItemId;
  loseItem?: ItemId;
  gainMemory?: MemoryId;
  setRoute?: RouteType;
  nextNode?: SceneNodeId;
  ending?: EndingId;
  /** Optional dynamic note when another choice/memory changes this outcome */
  isConditionalBranchTrigger?: 'barao_desvio';
  /** Dynamic modifier key evaluated by engine */
  modifierKey?:
    | 'cap14_no_broto'
    | 'cap15_fuga_sozinho'
    | 'cap16_ivo_grato'
    | 'cap18_marga_calada'
    | 'cap21_sabe_deixou'
    | 'barao_torre_skip';
}

export interface SceneProp {
  id: string;
  label: string;
  x: number; // world coordinate 0..worldWidth
  kind:
    | 'sign'
    | 'door'
    | 'lantern'
    | 'bench'
    | 'tree'
    | 'shrine'
    | 'coin'
    | 'bread'
    | 'book'
    | 'well'
    | 'sword'
    | 'cup'
    | 'bridge_post'
    | 'cart'
    | 'cauldron'
    | 'chain'
    | 'flower'
    | 'crate'
    | 'gravestone'
    | 'crayfish'
    | 'bell'
    | 'hay'
    | 'hourglass';
  dialogueSpeaker?: string;
  dialoguePortrait?: PortraitId;
  text: string;
  sound?: 'knock' | 'bell' | 'rustle' | 'coin' | 'creak' | 'splash';
}

export interface InquiryOption {
  id: string;
  label: string;
  speaker: string;
  portrait: PortraitId;
  response: string;
}

export interface SceneTheme {
  skyTop: string;
  skyBottom: string;
  hillFar: string;
  hillMid: string;
  groundTop: string;
  groundBottom: string;
  accent: string;
  fogColor: string;
  weather: WeatherType;
  sunOrMoon: 'moon' | 'sun' | 'eclipse' | 'dawn' | 'dusk' | 'none';
  sunX: number; // 0..1
  sunY: number; // 0..1
  landmark:
    | 'fundavale_door'
    | 'morvan_workshop'
    | 'church_pillars'
    | 'orchard_gate'
    | 'stone_throne'
    | 'snow_chapel'
    | 'bridge_abyss'
    | 'storm_road'
    | 'mountain_lion'
    | 'snowy_peak'
    | 'windmill'
    | 'market_court'
    | 'hanging_tree'
    | 'reaper_crossroads'
    | 'four_kings_camp'
    | 'baron_hall'
    | 'burning_tower'
    | 'starlit_lake'
    | 'foggy_swamp'
    | 'sun_meadow'
    | 'trumpet_hill'
    | 'dancer_arch'
    | 'fundavale_shop'
    | 'tarot_sanctum';
}

export interface SceneData {
  id: SceneNodeId;
  numberLabel: string;
  title: string;
  arcanaName: string;
  romanNumeral: string;
  cardSymbol: string;
  speaker: string;
  portrait: PortraitId;
  npcX: number; // world coordinate for NPC
  worldWidth: number;
  startX: number;
  introText: string;
  npcGreeting: string;
  inquiries: InquiryOption[];
  props: SceneProp[];
  choices: ChoiceOption[];
  defaultNext?: SceneNodeId;
  theme: SceneTheme;
  isBranch?: boolean;
  isReturn?: boolean;
  branchTag?: RouteType;
}

export interface EndingData {
  id: EndingId;
  title: string;
  subtitle: string;
  romanNumeral: string;
  arcanaLabel: string;
  description: string;
  epilogue: string;
  accentColor: string;
  canRetryFromCh15?: boolean;
  isPathEnding?: boolean;
}

export interface MarksState {
  key: number;
  shadow: number;
  surprise: number;
}

export interface PlayerProgress {
  currentNode: SceneNodeId;
  marks: MarksState;
  items: ItemId[];
  memories: MemoryId[];
  route: RouteType;
  visitedNodes: SceneNodeId[];
  choicesMade: Record<string, string>;
  unlockedCards: string[];
  playerX: number;
  sawPrologue: boolean;
  skipCh15Ch16: boolean;
  endingReached?: EndingId;
  updatedAt: number;
  label?: string;
}

export interface SaveSlot {
  slotId: 'auto' | 'slot1' | 'slot2' | 'slot3';
  name: string;
  data: PlayerProgress | null;
}

export type ScreenMode =
  | 'TITLE'
  | 'PROLOGUE'
  | 'PLAYING'
  | 'MORVAN_TABLE'
  | 'ENDING';
