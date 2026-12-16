// Monta public/data/<modalidade>.json a partir de data/src/*.mjs + data/src/anim/*.mjs
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const raiz = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(raiz, 'data/src');
const out = path.join(raiz, 'public/data');
fs.mkdirSync(out, { recursive: true });


const COMPLEMENTOS = (await import(url.pathToFileURL(path.join(srcDir, 'complementos.mjs')))).default;
const CRUZADAS = JSON.parse(fs.readFileSync(path.join(srcDir, '..', 'fontes-cruzadas.json'), 'utf8'));

const FONTES = {
  bale: {
    abt: { titulo: 'ABT Ballet Dictionary', url: 'https://www.abt.org/explore/learn/ballet-dictionary/' },
    wiki: { titulo: 'Glossary of ballet (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Glossary_of_ballet' },
    grant: { titulo: 'Gail Grant – Technical Manual and Dictionary of Classical Ballet', url: 'https://openlibrary.org/search?q=Technical+Manual+and+Dictionary+of+Classical+Ballet' },
    wikt: { titulo: 'Appendix: Glossary of ballet (Wiktionary)', url: 'https://en.wiktionary.org/wiki/Appendix:Glossary_of_ballet' },
    lbcc: { titulo: 'Ballet Terms – Fundamentals of Ballet (Long Beach City College, Prof. Sheree King)', url: 'https://lbcc.edu/sites/main/files/file-attachments/ballet_terms_ballet_1__2.pdf' },
    ct: { titulo: 'Glossary for Dance – Connecticut State Department of Education', url: 'https://portal.ct.gov/-/media/SDE/Arts/Guide-to-K12-Program-Development-in-the-Arts/Dance-Glossary.pdf' },
    'pos-pes': { titulo: 'Positions of the feet in ballet (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Positions_of_the_feet_in_ballet' },
    'pos-bracos': { titulo: 'Positions of the arms in ballet (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Positions_of_the_arms_in_ballet' },
    apta: { titulo: 'Glossary of Dance Terminology – Performing Arts SIG, Orthopaedic Section, APTA (1998)', url: 'https://www.orthopt.org/uploads/content_files/PASIG/PAglossary.pdf' },
    'wiki-giros': { titulo: 'Turn (dance) – pirouette, fouetté, piqué (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Pirouette' },
    balletwebb: { titulo: 'Ballet Webb – Technical Tuesday: Temps de cuisse (blog de professora; cita Andros on Ballet e Gail Grant)', url: 'https://balletwebb.blogspot.com/2015/06/technical-tuesday-temps-de-cuisse.html' },
    jorgen: { titulo: 'Ballet Terms – Ballet Jörgen (Canadá)', url: 'https://www.jorgendance.ca/ballet-vocabulary/ballet-terms-e/' }
  },
  jazz: {
    kraines: { titulo: 'Kraines & Pryor – Jump into Jazz', url: 'https://openlibrary.org/search?q=Jump+into+Jazz+Kraines' },
    'wiki-jazz': { titulo: 'Jazz dance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Jazz_dance' },
    'wiki-moves': { titulo: 'Glossary of dance moves (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Glossary_of_dance_moves' },
    ct: { titulo: 'Glossary for Dance – Connecticut State Department of Education', url: 'https://portal.ct.gov/-/media/SDE/Arts/Guide-to-K12-Program-Development-in-the-Arts/Dance-Glossary.pdf' },
    libretexts: { titulo: 'Whipp, Spears, Perlis & Kanamoto – So You Think You Know Dance? Fundamentals of Dance (LibreTexts, CC BY)', url: 'https://human.libretexts.org/Bookshelves/Dance/So_You_Think_You_Know_Dance_-_Fundamentals_of_Dance_(Whipp_Spears_Perlis_and_Kanamoto)' },
    'wiki-charleston': { titulo: 'Charleston (dance) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Charleston_(dance)' },
    'wiki-cakewalk': { titulo: 'Cakewalk (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cakewalk' },
    'wiki-shorty': { titulo: 'Shorty George Snowden (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Shorty_George' },
    'wiki-shimmy': { titulo: 'Shimmy (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Shimmy' },
    apta: { titulo: 'Glossary of Dance Terminology – Performing Arts SIG, Orthopaedic Section, APTA (1998)', url: 'https://www.orthopt.org/uploads/content_files/PASIG/PAglossary.pdf' },
    'wiki-jazzhands': { titulo: 'Jazz hands (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Jazz_hands' },
    'wiki-grapevine': { titulo: 'Grapevine (dance move) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Grapevine_(dance_move)' },
    'wiki-fosse': { titulo: 'Bob Fosse – estilo e inovações (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Bob_Fosse' },
    'wiki-suzieq': { titulo: 'Suzie Q (dance move) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Suzie_Q_(dance_move)' }
  },
  contemporaneo: {
    'wiki-graham': { titulo: 'Graham technique (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Graham_technique' },
    'wiki-limon': { titulo: 'José Limón (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Jos%C3%A9_Lim%C3%B3n' },
    'wiki-cunningham': { titulo: 'Merce Cunningham (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Merce_Cunningham' },
    'wiki-horton': { titulo: 'Lester Horton (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Lester_Horton' },
    'wiki-contemp': { titulo: 'Contemporary dance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Contemporary_dance' },
    'wiki-ci': { titulo: 'Contact improvisation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Contact_improvisation' },
    ct: { titulo: 'Glossary for Dance – Connecticut State Department of Education', url: 'https://portal.ct.gov/-/media/SDE/Arts/Guide-to-K12-Program-Development-in-the-Arts/Dance-Glossary.pdf' },
    libretexts: { titulo: 'Whipp, Spears, Perlis & Kanamoto – So You Think You Know Dance? Fundamentals of Dance (LibreTexts, CC BY)', url: 'https://human.libretexts.org/Bookshelves/Dance/So_You_Think_You_Know_Dance_-_Fundamentals_of_Dance_(Whipp_Spears_Perlis_and_Kanamoto)' },
    'wiki-release': { titulo: 'Release technique (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Release_technique' },
    'wiki-moves': { titulo: 'Glossary of dance moves (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Glossary_of_dance_moves' },
    apta: { titulo: 'Glossary of Dance Terminology – Performing Arts SIG, Orthopaedic Section, APTA (1998)', url: 'https://www.orthopt.org/uploads/content_files/PASIG/PAglossary.pdf' },
    letsdance: { titulo: "What Is Floorwork in Dance? Definition & Beginner Moves (Let's Dance – escola de dança)", url: 'https://lets-dance.net/en-CA/blog/floorwork' },
    mozaik: { titulo: 'Dance glossary – Mozaïk Ballet (escola de dança, Paris)', url: 'https://mozaikballet.com/en/lexique/' },
    pbt: { titulo: 'Progressing Ballet Technique (PBT) – Releasing the Spine (roll down / roll up)', url: 'https://www.pbt.dance/en/training-portal/pbt/tutorials/pbt-advanced/warm-down-and-flexibility-senior-adv/releasing-the-spine-advanced' },
    thebreaks: { titulo: 'The Breaks – Helicopter (coffee grinder): referência histórica do breaking', url: 'https://thebreaks.org/articles/helicopter.html' },
    nsw: { titulo: 'A modern moment – technique exercises, Dance Stage 5 (NSW Department of Education, Austrália)', url: 'https://education.nsw.gov.au/teaching-and-learning/curriculum/creative-arts/creative-arts-curriculum-resources-k-12/7-10-curriculum-resources/dance-s5-a-modern-moment.html' },
    nantes: { titulo: 'Dance glossary – Nantes Danse (escola de dança, Nantes)', url: 'https://nantesdanse.com/en/lexique.html' },
    'wiki-giros': { titulo: 'Turn (dance) – pirouette com ou sem en dehors (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Pirouette' },
    stolaf: { titulo: 'Anthony Roberts – Modern Dance Technique Terminology (St. Olaf College, Dance Dept.)', url: 'https://www.stolaf.edu/depts/dance/faculty/anthony/courses/Modern-Dance-Language.htm' },
    'wiki-cartwheel': { titulo: 'Cartwheel (gymnastics) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Cartwheel_(gymnastics)' },
    'wiki-sarvangasana': { titulo: 'Sarvangasana – shoulder stand (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Sarvangasana' },
    perces: { titulo: 'Perces, Forsythe & Bell – The Dance Technique of Lester Horton (Princeton Book Co., 1992)', url: 'https://openlibrary.org/search?q=The+Dance+Technique+of+Lester+Horton' }
  }
};

const META = {
  bale: { nome: 'Balé Clássico', slogan: 'Técnica, postura e leveza para todas as idades.', professor: { nome: 'Needinha', figurino: 'coque com laço rosa, collant rosa, tutu de tule, meia-calça e sapatilhas' } },
  jazz: { nome: 'Jazz', slogan: 'Energia, estilo e movimento.', professor: { nome: 'Needinha', figurino: 'rabo de cavalo com elástico roxo, top preto, calça jogger preta e tênis' } },
  contemporaneo: { nome: 'Dança Contemporânea', slogan: 'Expressão, liberdade e conexão.', professor: { nome: 'Needinha', figurino: 'coque baixo, collant verde-água, saia fluida e pés descalços' } }
};

let total = 0;
for (const id of Object.keys(META)) {
  const arquivos = fs.readdirSync(srcDir).filter(f => f.startsWith(id === 'bale' ? 'bale' : id) && f.endsWith('.mjs')).sort();
  let passos = [];
  for (const f of arquivos) passos = passos.concat((await import(url.pathToFileURL(path.join(srcDir, f)))).default);
  // Os vídeos do YouTube (data/videos.json + data/auditoria-visual.json) são só referência
  // interna para conferir as animações (revisao.html?ref=1); não vão para o app publicado.
  for (const p of passos) { delete p.video; delete p.video_escola; }
  const animPath = path.join(srcDir, 'anim', id + '.mjs');
  const anims = fs.existsSync(animPath) ? (await import(url.pathToFileURL(animPath) + '?v=' + Date.now())).default : {};
  for (const p of passos) if (anims[p.id]) p.anim = anims[p.id];
  // complementos técnicos (só preenchem campos vazios) e fontes cruzadas verificadas
  for (const p of passos) {
    const c = COMPLEMENTOS[`${id}/${p.id}`];
    if (c?.t && !(p.tecnica || []).length) p.tecnica = c.t;
    if (c?.e && !(p.erros || []).length) p.erros = c.e;
    const extra = [...(CRUZADAS[`${id}/${p.id}`] || []), ...(c?.f || [])];
    p.fontes = [...new Set([...(p.fontes || []), ...extra])];
  }
  const doc = { id, ...META[id], fontes: FONTES[id], passos };
  fs.writeFileSync(path.join(out, `${id}.json`), JSON.stringify(doc));
  total += passos.length;
  console.log(`${id}: ${passos.length} passos (${passos.filter(p => p.anim).length} animados)`);
}
console.log('total', total);
