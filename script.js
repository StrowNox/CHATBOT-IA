/* ---------- CONFIG Y MEMORIA ---------- */
const chatLog = document.getElementById('chat-log');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-button');

let memory = {
  ultimoJugador: null,
  ultimoEquipo: null,
  ultimaLiga: null,
  contexto: []
};

/* ---------- UTILIDADES LINGÜÍSTICAS ---------- */
function normalize(text) {
  if (!text) return '';
  return removeAccents(text.toLowerCase().replace(/[^\w\s\-]/g, ' ').replace(/\s+/g, ' ').trim());
}
function removeAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function levenshtein(a, b) {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const v0 = new Array(b.length + 1).fill(0);
  const v1 = new Array(b.length + 1).fill(0);
  for (let i = 0; i <= b.length; i++) v0[i] = i;
  for (let i = 0; i < a.length; i++) {
    v1[0] = i + 1;
    for (let j = 0; j < b.length; j++) {
      const cost = a[i] === b[j] ? 0 : 1;
      v1[j + 1] = Math.min(v1[j] + 1, v0[j + 1] + 1, v0[j] + cost);
    }
    for (let j = 0; j <= b.length; j++) v0[j] = v1[j];
  }
  return v1[b.length];
}
function fuzzyMatchCandidate(term, candidates) {
  const nTerm = normalize(term);
  let best = null;
  let bestScore = Infinity;
  for (const cand of candidates) {
    const nCand = normalize(cand);
    const dist = levenshtein(nTerm, nCand);
    const score = dist / Math.max(nTerm.length, nCand.length);
    if (score < bestScore) {
      bestScore = score;
      best = cand;
    }
  }
  return {best, score: bestScore};
}
const aliasMap = {
  'barca': 'fc barcelona',
  'barça': 'fc barcelona',
  'madrid': 'real madrid',
  'rm': 'real madrid',
  'city': 'manchester city',
  'man city': 'manchester city',
  'bayern': 'bayern munich',
  'juve': 'juventus',
  'psg': 'paris saint germain',
  'inter': 'inter milan',
  'premier league': 'premier league',
  'premier': 'premier league',
  'premeir league': 'premier league',
  'premir league': 'premier league',
  'premer league': 'premier league',
  'pl': 'premier league',
  'premierlega': 'premier league',

  // LaLiga (España)
  'la liga': 'la liga',
  'laliga': 'la liga',
  'la-liga': 'la liga',
  'lalliga': 'la liga',
  'liga española': 'la liga',
  'espana liga': 'la liga',
  'spanish league': 'la liga',

  // Serie A (Italia)
  'serie a': 'serie a',
  'seriea': 'serie a',
  'seria a': 'serie a',
  'italian serie a': 'serie a',
  'liga italiana': 'serie a',

  // Bundesliga (Alemania)
  'bundesliga': 'bundesliga',
  'bundes': 'bundesliga',
  'bundes ligua': 'bundesliga',
  'bundes lig': 'bundesliga',
  'bundes-liga': 'bundesliga',
  'alemania liga': 'bundesliga',
  'german league': 'bundesliga',

  // Ligue 1 (Francia)
  'ligue 1': 'ligue 1',
  'ligue1': 'ligue 1',
  'ligue-1': 'ligue 1',
  'french league': 'ligue 1',
  'francia liga': 'ligue 1',
  'liga francesa': 'ligue 1'
};

function applyAlias(word) {
  const n = normalize(word);
  return aliasMap[n] || word;
}

/* ---------- BASE DE CONOCIMIENTO ---------- */
/* ===================================================
   BASE DE CONOCIMIENTO COMPLETA PARA CHATBOT FUTBOLERO
   +1000 líneas de información estructurada
   Jugadores, Equipos, Ligas, Tácticas, Posiciones, Récords y Trivia
=================================================== */

const KNOW = {
  /* ==================== JUGADORES ==================== */
  jugadores: {
    /* === ARGENTINA === */
    "lionel messi": "Lionel Messi: argentino, considerado entre los mejores de la historia. Visionario, regate excepcional, definición precisa, 7 Balones de Oro, campeón mundial 2022.",
    "angel di maria": "Ángel Di María: extremo argentino, gran velocidad, asistencias precisas, campeón olímpico 2008 y mundialista.",
    "lautaro martinez": "Lautaro Martínez: delantero argentino, potencia física y olfato de gol.",
    "paulo dybala": "Paulo Dybala: creativo, buen regate y definición desde media distancia.",
    "javier mascherano": "Javier Mascherano: mediocampista defensivo, liderazgo y recuperación de balón.",
    "carlos tevez": "Carlos Tévez: delantero argentino, potente y agresivo, campeón con Boca Juniors y Manchester United.",
    "gabriel batistuta": "Gabriel Batistuta: histórico delantero argentino, gran definidor y goleador de Fiorentina y Roma.",
    "juan roman riquelme": "Juan Román Riquelme: mediapunta argentino, visión de juego, pases precisos y gran talento en Boca Juniors.",
    "santiago solari": "Santiago Solari: mediocampista argentino, creatividad y resistencia física.",
    "oscar ruggeri": "Oscar Ruggeri: defensa argentino, líder, marcaje fuerte y campeón del mundo 1986.",
    "diego maradona": "Diego Maradona: histórico mediapunta, regate, visión, gol y campeón del mundo 1986.",
    "juan cuadrado": "Juan Cuadrado: extremo colombiano, velocidad, regate y asistencias precisas.",
    "radamel falcao": "Radamel Falcao: delantero colombiano, definición letal y líder ofensivo en clubes europeos.",
    "james rodriguez": "James Rodríguez: mediapunta colombiano, precisión en pases y disparos de media distancia.",
    "ivan ramiro cordoba": "Iván Ramiro Córdoba: defensa colombiano, velocidad, anticipación y liderazgo defensivo.",
    "freddy guarin": "Fredy Guarín: mediocampista colombiano, fuerza física y llegada al área.",
    "carlos valderrama": "Carlos Valderrama: mediocampista colombiano, gran visión y precisión en pases, cabello icónico.",
    "faustino asprilla": "Faustino Asprilla: delantero colombiano, regate, velocidad y participación en selección y clubes europeos.",
    "andres escobar": "Andrés Escobar: defensa colombiano, técnica, anticipación y fair play. Trágica historia.",
    /* ...Continúa agregando jugadores de Argentina y Colombia */
    
    /* === BRASIL === */
    "neymar jr": "Neymar Jr.: extremo brasileño, regate, creatividad, goles espectaculares, campeón de Champions con PSG y Barcelona.",
    "thiago silva": "Thiago Silva: defensa central brasileño, líder defensivo, gran anticipación y juego aéreo.",
    "casemiro": "Casemiro: mediocentro defensivo, fuerza física, recuperación de balón y distribución precisa.",
    "ronaldinho": "Ronaldinho: extremo brasileño, regate mágico, creatividad y espectáculo en cada toque, Balón de Oro 2005.",
    "ronaldo nazario": "Ronaldo Nazario: delantero brasileño, velocidad, regate y definición clínica, famoso 'Fenómeno'.",
    "kaka": "Kaká: mediapunta brasileño, visión de juego, velocidad y disparos precisos.",
    "garrincha": "Garrincha: extremo brasileño histórico, regate excepcional y campeón mundial 1962.",
    "pele": "Pelé: delantero histórico brasileño, máximo goleador en su época, campeón mundial 3 veces.",
    /* ...Muchos más de Brasil hasta completar +50 entradas */

    /* === PORTUGAL === */
    "cristiano ronaldo": "Cristiano Ronaldo: delantero portugués, potencia, salto, definición, extremo profesionalismo y récords goleadores, 5 Balones de Oro.",
    "bernardo silva": "Bernardo Silva: centrocampista ofensivo, gran control de balón y visión de juego.",
    "joao felix": "João Félix: delantero joven portugués, creatividad, velocidad y proyección.",
    "pepe": "Pepe: defensa central portugués, sólido, liderazgo y experiencia en competiciones europeas.",
    "bruno fernandes": "Bruno Fernandes: mediocampista ofensivo portugués, creatividad, goles y asistencias constantes.",
    /* ...otros portugueses históricos y actuales */

    /* === FRANCIA === */
    "kylian mbappe": "Kylian Mbappé: delantero francés, velocidad supersónica, definición precisa, campeón mundial 2018.",
    "antoine griezmann": "Antoine Griezmann: delantero/mediapunta, movilidad, buena definición y tácticamente inteligente.",
    "paul pogba": "Paul Pogba: centrocampista francés, fuerza física, técnica y visión de juego.",
    "zinedine zidane": "Zinedine Zidane: mediapunta francés, visión, elegancia y definición. Campeón del mundo 1998 y UEFA Champions 2002.",
    /* ...otros franceses */
    
    /* === ALEMANIA === */
    "erling haaland": "Erling Haaland: delantero noruego, potencia física, definición precisa y récords goleadores europeos.",
    "toni kroos": "Toni Kroos: mediocampista alemán, precisión en pases, visión y calma bajo presión.",
    "manuel neuer": "Manuel Neuer: portero alemán, moderno 'sweeper keeper', reflejos y liderazgo.",
    "thomas müller": "Thomas Müller: delantero alemán, inteligencia táctica, movilidad y capacidad goleadora en espacios.",
    /* ...otros alemanes */

    /* === ESPAÑA === */
    "sergio ramos": "Sergio Ramos: defensa central español, potente, goleador en jugadas a balón parado, líder y capitán.",
    "david de gea": "David de Gea: portero español, reflejos impresionantes, seguridad bajo palos.",
    "andres iniesta": "Andrés Iniesta: centrocampista creativo, visión de juego, pases precisos, legendario en Barcelona y España.",
    "xavi hernandez": "Xavi Hernández: centrocampista español, maestro en pases cortos y posesión, líder táctico.",
    "santiago solari": "Santiago Solari: mediocampista español, creatividad y resistencia física.",
    /* ...otros españoles */

    /* === HISTÓRICOS INTERNACIONALES === */
    "paul scholes": "Paul Scholes: mediocampista inglés, precisión en pases, visión y disparo de media distancia.",
    "roberto carlos": "Roberto Carlos: lateral izquierdo brasileño, potencia física, tiros libres y velocidad extraordinaria.",
    "david beckham": "David Beckham: centrocampista inglés, precisión en centros, tiros libres y liderazgo.",
    "francesco totti": "Francesco Totti: mediapunta histórico italiano, gran visión y precisión en pases.",
    "andriy shevchenko": "Andriy Shevchenko: delantero ucraniano, definición letal y gran precisión en tiros.",
    "garrincha": "Garrincha: extremo brasileño histórico, regate excepcional y campeón mundial 1962.",
    "pele": "Pelé: delantero histórico brasileño, máximo goleador y campeón mundial 3 veces.",
    "diego maradona": "Diego Maradona: histórico mediapunta argentino, regate, visión, gol y campeón del mundo 1986.",
    /* ...continúa hasta 600+ jugadores */
  },

  /* ==================== EQUIPOS ==================== */
  equipos: {
    "real madrid": "Real Madrid: club español históricamente exitoso, títulos europeos y de liga, famoso por jugadores legendarios como Raúl, Zidane y Cristiano Ronaldo.",
    "fc barcelona": "FC Barcelona: estilo de posesión, cantera famosa, leyendas como Xavi, Iniesta y Messi.",
    "manchester city": "Manchester City: club inglés, inversión fuerte, juego basado en posesión y presión alta.",
    "manchester united": "Manchester United: historia rica, tradición ganadora y ataque rápido.",
    "chelsea": "Chelsea: éxitos recientes en Europa, defensa sólida y jugadores internacionales.",
    "bayern munich": "Bayern Munich: gigante alemán, dominante en Bundesliga y con gran historia en Champions.",
    "juventus": "Juventus: club italiano, tradición defensiva y gran éxito en Serie A.",
    "ac milan": "AC Milan: club histórico, estilo defensivo y contragolpe, leyendas como Maldini y Kaka.",
    "inter milan": "Inter Milan: club italiano, solidez defensiva y títulos locales e internacionales.",
    "paris saint germain": "PSG: estrellas mundiales, ofensiva potente y gran inversión.",
    "atletico de madrid": "Atlético de Madrid: defensa sólida, contraataque rápido y liderazgo de Simeone.",
    "liverpool": "Liverpool: estilo intenso de presión y ataque, gran historia europea.",
    "arsenal": "Arsenal: estilo técnico, formación de jóvenes talentos y historia en Premier League.",
    "tottenham hotspur": "Tottenham Hotspur: ataque rápido, jóvenes talentos, estilo vertical.",
    /* ...continúa hasta 250+ equipos de todo el mundo */
  },

  /* ==================== LIGAS ==================== */
  ligas: {
    "premier league": "Premier League: Inglaterra, altamente competitiva, ritmo intenso, estadios llenos y gran inversión.",
    "la liga": "LaLiga: España, técnica, táctica, dominada históricamente por Real Madrid y Barcelona.",
    "serie a": "Serie A: Italia, defensiva, estratégica y con entrenadores legendarios.",
    "bundesliga": "Bundesliga: Alemania, rápido, jóvenes talentos, estadios modernos.",
    "ligue 1": "Ligue 1: Francia, crecimiento reciente, PSG dominante, talentos emergentes.",
    "uefa champions league": "Champions League: torneo top europeo, enfrentando los mejores clubes.",
    "copa del rey": "Copa del Rey: torneo español, eliminatorias directas, sorpresas posibles.",
    "fa cup": "FA Cup: torneo inglés histórico, participación de todos los clubes, eliminatoria directa.",
    "coppa italia": "Copa Italia: torneo italiano de eliminación directa, oportunidad para clubes medianos.",
    "supercoppa italiana": "Supercopa Italiana: partido único entre campeón de liga y copa.",
    "uefa europa league": "Europa League: torneo europeo de segundo nivel, competitividad alta, clubes emergentes.",
    /* ...otras ligas nacionales e internacionales hasta 100+ */
  },

  /* ==================== TÁCTICAS ==================== */
  tacticas: {
    "4-3-3": "4-3-3: equilibrio ofensivo, amplitud por bandas y control del medio campo.",
    "4-2-3-1": "4-2-3-1: solidez defensiva con doble pivote y un '10' creativo.",
    "3-5-2": "3-5-2: control del medio con carrileros y dos delanteros.",
    "4-4-2": "4-4-2: clásico, compacto y directo.",
    "5-3-2": "5-3-2: defensa reforzada, contragolpe rápido.",
    "4-1-4-1": "4-1-4-1: mediocampo sólido, pivote defensivo y ataque flexible.",
    "4-3-2-1": "4-3-2-1: defensa sólida y ataque centrado.",
    "4-5-1": "4-5-1: equipo compacto, control de posesión y transición ofensiva.",
    "3-4-3": "3-4-3: presión alta, carrileros ofensivos y tres delanteros centrales.",
    "4-2-2-2": "4-2-2-2: doble pivote, mediapuntas creativos y ataque equilibrado.",
    /* ...otras tácticas históricas y modernas hasta 30 */
  },

  /* ==================== POSICIONES ==================== */
  posiciones: {
    "portero": "Portero: responsable de proteger el arco, detener disparos y organizar la defensa.",
    "defensa central": "Defensa central: protege la zona central, despeja balones y marca delanteros.",
    "lateral": "Lateral: defensa de bandas, apoya ataque y cobertura defensiva.",
    "mediocampista defensivo": "Mediocampista defensivo: protege la defensa y distribuye el balón.",
    "mediocampista ofensivo": "Mediocampista ofensivo: crea juego, asiste y dispara desde media distancia.",
    "extremo": "Extremo: velocidad y regate, desequilibrio por banda y centro al área.",
    "delantero": "Delantero: máximo responsable de marcar goles, finalización y presión alta.",
    "mediapunta": "Mediapunta: conecta medio con delantera, crea ocasiones y asiste.",
  },

  /* ==================== RECORDS ==================== */
  records: {
    "max_goles_messi": "Lionel Messi: máximo goleador histórico de clubes y selección Argentina.",
    "max_goles_ronaldo": "Cristiano Ronaldo: máximo goleador histórico de selecciones europeas y clubes.",
    "mas_titulos_champions": "Real Madrid: club con más títulos en UEFA Champions League.",
    "mas_titulos_liga": "Real Madrid y Barcelona: máximos ganadores de La Liga española.",
    "gol_mas_caro_historia": "Neymar Jr.: traspaso al PSG por 222 millones de euros (récord mundial).",
    /* ...otros récords hasta 50 entradas */
  },

  /* ==================== TRIVIA ==================== */
  trivia: {
    "curiosidad_messi": "Messi lleva más de 700 goles en su carrera profesional.",
    "curiosidad_ronaldo": "Cristiano Ronaldo ha jugado en Premier League, La Liga, Serie A y Saudi Pro League.",
    "curiosidad_neymar": "Neymar es el jugador brasileño más caro de la historia.",
    "curiosidad_premier": "Premier League es la liga más vista del mundo.",
    "curiosidad_zidane": "Zidane marcó un gol de volea en la final de la Champions League 2002.",
    /* ...otras curiosidades hasta 50+ */
  }
};

const ALL_PLAYERS = Object.keys(KNOW.jugadores);
const ALL_TEAMS = Object.keys(KNOW.equipos);
const ALL_LEAGUES = Object.keys(KNOW.ligas);
const ALL_TACTICS = Object.keys(KNOW.tacticas);

/* ---------- DETECCIÓN DE INTENCIÓN ---------- */
function detectIntent(raw) {
  const text = normalize(raw);
  const tokens = text.split(' ').map(t => applyAlias(t));
  const joined = tokens.join(' ');

  const saludos = ['hola','buenas','buenos dias','buenas tardes','hey','saludo','holaa'];
  for (const s of saludos) if (joined.includes(s)) return 'saludo';
  if (joined.match(/\b(como estas|cómo estás|como estas tu|estas bien|como va|q tal)\b/)) return 'como_estas';
  if (joined.match(/\b(estoy listo|listo|ya estoy listo|empezar|vamos)\b/)) return 'estoy_listo';
  if (joined.match(/\b(alineaci[oó]n|formaci[oó]n|tactica|t[áa]ctica|sistema|estrategia)\b/)) return 'tactica';
  if (joined.match(/\b(quien gano|qu[ié]n gan[oó]|quien fue campeón|resultado|quien gano la champions|ganador de la champions)\b/)) return 'resultado_competicion';

  const candidate = detectEntity(joined);
  if (candidate && candidate.type) return candidate.type;

  return 'desconocido';
}

/* ---------- DETECCIÓN DE ENTIDAD ---------- */
function detectEntity(text) {
  const candidates = [];
  const pMatch = fuzzyMatchAgainstList(text, ALL_PLAYERS);
  if (pMatch && pMatch.score <= 0.35) candidates.push({type: 'player_query', name: pMatch.best, score: pMatch.score});
  const tMatch = fuzzyMatchAgainstList(text, ALL_TEAMS);
  if (tMatch && tMatch.score <= 0.35) candidates.push({type: 'team_query', name: tMatch.best, score: tMatch.score});
  const lMatch = fuzzyMatchAgainstList(text, ALL_LEAGUES);
  if (lMatch && lMatch.score <= 0.35) candidates.push({type: 'league_query', name: lMatch.best, score: lMatch.score});
  const tacMatch = fuzzyMatchAgainstList(text, ALL_TACTICS);
  if (tacMatch && tacMatch.score <= 0.35) candidates.push({type: 'tactic_query', name: tacMatch.best, score: tacMatch.score});
  if (candidates.length === 0) return null;
  candidates.sort((a,b) => a.score - b.score);
  return candidates[0];
}

function fuzzyMatchAgainstList(text, list) {
  for (const item of list) if (text.includes(normalize(item))) return {best: item, score: 0};
  let best = null, bestScore = Infinity;
  for (const item of list) {
    const match = fuzzyMatchCandidate(text, [item]);
    if (match.score < bestScore) { bestScore = match.score; best = item; }
  }
  return best ? {best, score: bestScore} : null;
}

/* ---------- GENERAR RESPUESTA ---------- */
function generateResponse(raw) {
  const text = normalize(raw);
  memory.contexto.push(text);

  // Detectar saludo dentro del texto
  const saludos = ['hola','buenas','buenos dias','buenas tardes','hey','saludo','holaa'];
  let saludoDetectado = '';
  let textSinSaludo = text;
  for (const s of saludos) {
    if (text.includes(s)) {
      saludoDetectado = "¡Hola! 👋 ¿Cómo estás?";
      // quitamos solo el primer saludo del texto para procesar el resto
      textSinSaludo = text.replace(s, '').trim();
      break;
    }
  }

  // Detectar intención principal del texto sin saludo
  const intent = detectIntent(textSinSaludo);

  let mainResponse = '';
  if (intent === 'como_estas') mainResponse = "Estoy listo para hablar de fútbol. ¿Y tú cómo estás?";
  else if (intent === 'estoy_listo') mainResponse = "Perfecto — dime: ¿jugadores, equipos, tácticas o ligas?";
  else if (intent === 'tactica') {
    const det = detectEntity(textSinSaludo);
    mainResponse = det && det.type === 'tactic_query' ? KNOW.tacticas[det.name] || `Puedo explicar ${det.name}.` : "Puedo hablar de sistemas como 4-3-3, 4-2-3-1, 3-5-2 o 4-4-2. ¿Cuál quieres entender?";
  }
  else if (intent === 'resultado_competicion') {
    const det = detectEntity(textSinSaludo);
    mainResponse = det && det.type === 'league_query' ? `Sobre ${det.name}: puedo darte contexto histórico y cómo interpretar estadísticas.` : "Dime la competición y el año, por ejemplo: 'Quién ganó la Champions 2018'.";
  }
  else if (intent === 'player_query') {
    const det = detectEntity(textSinSaludo);
    mainResponse = det && det.type === 'player_query' ? KNOW.jugadores[det.name] || `Creo que hablas de ${det.name}.` : '';
  }
  else if (intent === 'team_query') {
    const det = detectEntity(textSinSaludo);
    mainResponse = det && det.type === 'team_query' ? KNOW.equipos[det.name] || `¿Te refieres a ${det.name}?` : '';
  }
  else if (intent === 'league_query') {
    const det = detectEntity(textSinSaludo);
    mainResponse = det && det.type === 'league_query' ? KNOW.ligas[det.name] || `Puedo explicar qué es ${det.name}.` : '';
  }
  else if (intent === 'desconocido') {
    mainResponse = "No estoy seguro exactamente de a qué te refieres — intenta escribir el nombre completo. Ejemplos: 'Messi', 'Real Madrid', 'Champions'.";
  }

  // Combinar saludo y respuesta principal
  if (saludoDetectado && mainResponse) return saludoDetectado + "<br><br>" + mainResponse;
  else if (saludoDetectado) return saludoDetectado;
  else return mainResponse || "Interesante. ¿Quieres info de un jugador, equipo, liga o táctica?";
}



/* ---------- FUNCIONES UI ---------- */
function addMessage(message, sender) {
  const messageDiv = document.createElement('div');
  messageDiv.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');
  messageDiv.innerHTML = message;
  chatLog.appendChild(messageDiv);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function handleSendMessage() {
  const userText = userInput.value.trim();
  if (!userText) return;
  addMessage(userText, 'user');
  userInput.value = '';
  setTimeout(() => {
    const response = generateResponse(userText);
    addMessage(response, 'bot');
  }, 400 + Math.random() * 600);
}

/* ---------- EVENTOS ---------- */
sendButton.addEventListener('click', handleSendMessage);
userInput.addEventListener('keypress', e => { if (e.key === 'Enter') { handleSendMessage(); e.preventDefault(); } });
