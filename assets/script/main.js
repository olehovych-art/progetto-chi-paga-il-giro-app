// ==========================================
// 1. INIZIALIZZAZIONE E LOCAL STORAGE
// ==========================================
let gruppi = JSON.parse(localStorage.getItem('gruppiChiOffre')) || [];
let giri = JSON.parse(localStorage.getItem('giriChiOffre')) || [];
let coinquiliniCasa = JSON.parse(localStorage.getItem('coinquiliniCasa')) || [];
let speseCasa = JSON.parse(localStorage.getItem('speseCasa')) || [];
let gruppoAttivoId = localStorage.getItem('gruppoAttivoId') || (gruppi.length > 0 ? gruppi[0].id : null);

let membriTemporanei = [];
let fotoMembriTemporanee = {};
let modalitaModificaId = null; // ID del gruppo in fase di modifica (null = nuovo gruppo)
let membroFotoInAttesa = null;
let immagineInRitaglio = null;
let scalaRitaglio = 1;
let posizioneRitaglio = { x: 0, y: 0 };
let trascinamentoRitaglio = null;
let timerRoulette = null;
let rouletteInCorso = false;
const modaleRitaglioFoto = bootstrap.Modal.getOrCreateInstance(document.getElementById('photoCropModal'));

// Elementi di navigazione
const navHome = document.getElementById('navHome');
const navGroups = document.getElementById('navGroups');
const navHistory = document.getElementById('navHistory');
const navHouseExpenses = document.getElementById('navHouseExpenses');

const viewHome = document.getElementById('viewHome');
const viewGroups = document.getElementById('viewGroups');
const viewHistory = document.getElementById('viewHistory');
const viewHouseExpenses = document.getElementById('viewHouseExpenses');
const appSubtitle = document.getElementById('appSubtitle');

const traduzioniSottotitolo = {
  it: 'A chi tocca oggi?',
  en: 'Who is it for today?',
  es: '¿A quién le toca hoy?',
  fr: 'À qui le tour aujourd\'hui ?',
  de: 'Wer ist heute dran?',
  pt: 'Quem paga hoje?',
  nl: 'Wie is er vandaag aan de beurt?',
  pl: 'Kto płaci dzisiaj?',
  tr: 'Bugün sıra kimde?',
  ru: 'Кому очередь сегодня?',
  uk: 'Кому черга сьогодні?',
  ar: 'من دوره اليوم؟',
  zh: '今天轮到谁？',
  ja: '今日は誰の番？',
  ko: '오늘은 누구 차례야?',
};

const linguaDispositivo = (navigator.languages || [navigator.language])[0]?.slice(0, 2).toLowerCase() || 'it';
if (appSubtitle) {
  appSubtitle.textContent = traduzioniSottotitolo[linguaDispositivo] || traduzioniSottotitolo.en;
}

// Elementi Vista Gruppi
const groupNameInput = document.getElementById('groupNameInput');
const memberNameInput = document.getElementById('memberNameInput');
const btnAddMember = document.getElementById('btnAddMember');
const tempMembersList = document.getElementById('tempMembersList');
const memberPhotoInput = document.getElementById('memberPhotoInput');
const photoCropCanvas = document.getElementById('photoCropCanvas');
const photoCropZoom = document.getElementById('photoCropZoom');
const btnSaveCroppedPhoto = document.getElementById('btnSaveCroppedPhoto');
const photoCropContext = photoCropCanvas.getContext('2d');
const btnCreateGroup = document.getElementById('btnCreateGroup');
const btnOpenCreateGroup = document.getElementById('btnOpenCreateGroup');
const btnCancelGroupForm = document.getElementById('btnCancelGroupForm');
const groupFormCard = document.getElementById('groupFormCard');
const groupFormTitle = document.getElementById('groupFormTitle');
const groupsList = document.getElementById('groupsList');

// Elementi Vista Home & Cronologia
const payerSelect = document.getElementById('payerSelect');
const amountInput = document.getElementById('amountInput');
const btnRecord = document.getElementById('btnRecord');
const btnRoulette = document.getElementById('btnRoulette');
const rouletteResult = document.getElementById('rouletteResult');
const lastPayerName = document.getElementById('lastPayerName');
const lastPayerTime = document.getElementById('lastPayerTime');
const lastPayerAvatar = document.getElementById('lastPayerAvatar');
const todayPayerName = document.getElementById('todayPayerName');
const todayPayerAvatar = document.getElementById('todayPayerAvatar');
const statsList = document.getElementById('statsList');
const monthlyStatsPeriod = document.getElementById('monthlyStatsPeriod');
const monthlyStatsList = document.getElementById('monthlyStatsList');
const historyList = document.getElementById('historyList');
const roommateForm = document.getElementById('roommateForm');
const roommateNameInput = document.getElementById('roommateNameInput');
const roommatesList = document.getElementById('roommatesList');
const householdExpenseForm = document.getElementById('householdExpenseForm');
const houseExpenseCategory = document.getElementById('houseExpenseCategory');
const houseExpenseDescription = document.getElementById('houseExpenseDescription');
const houseExpensePayer = document.getElementById('houseExpensePayer');
const houseExpenseAmount = document.getElementById('houseExpenseAmount');
const saveHouseExpenseButton = document.getElementById('saveHouseExpenseButton');
const houseExpenseCategoryLabel = document.getElementById('houseExpenseCategoryLabel');
const houseExpenseOtherCategory = document.getElementById('houseExpenseOtherCategory');
const houseExpenseCategoryButtons = document.querySelectorAll('[data-house-expense-category]');
const houseExpenseMonth = document.getElementById('houseExpenseMonth');
const houseExpenseMonthTotal = document.getElementById('houseExpenseMonthTotal');
const houseExpenseBalances = document.getElementById('houseExpenseBalances');
const houseExpenseHistory = document.getElementById('houseExpenseHistory');
const formatoImporto = new Intl.NumberFormat(navigator.language || 'it-IT', {
  style: 'currency',
  currency: 'EUR'
});
const meseAttuale = new Date();
houseExpenseMonth.value = `${meseAttuale.getFullYear()}-${String(meseAttuale.getMonth() + 1).padStart(2, '0')}`;

function selezionaCategoriaSpesa(categoria) {
  const categoriePrincipali = ['Affitto', 'Bollette', 'Spesa'];
  houseExpenseCategory.value = categoria;
  houseExpenseCategoryLabel.textContent = `Categoria selezionata: ${categoria}`;

  document.querySelectorAll('.house-expense-main-category').forEach(button => {
    const selezionato = button.dataset.houseExpenseCategory === categoria;
    button.classList.toggle('btn-warning', selezionato);
    button.classList.toggle('btn-outline-warning', !selezionato);
    button.setAttribute('aria-pressed', String(selezionato));
  });

  const selezionatoAltro = !categoriePrincipali.includes(categoria);
  houseExpenseOtherCategory.classList.toggle('btn-warning', selezionatoAltro);
  houseExpenseOtherCategory.classList.toggle('btn-outline-warning', !selezionatoAltro);
  houseExpenseOtherCategory.setAttribute('aria-pressed', String(selezionatoAltro));

  document.querySelectorAll('.house-expense-subcategory').forEach(button => {
    button.classList.toggle('active', button.dataset.houseExpenseCategory === categoria);
  });
}

houseExpenseCategoryButtons.forEach(button => {
  button.addEventListener('click', () => selezionaCategoriaSpesa(button.dataset.houseExpenseCategory));
});

function normalizzaNome(nome) {
  return nome.trim().toLocaleLowerCase('it-IT');
}

function dataDelGiro(giro) {
  if (giro.dataISO) {
    const dataISO = new Date(giro.dataISO);
    if (!Number.isNaN(dataISO.getTime())) return dataISO;
  }

  const dataLegacy = String(giro.orario || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!dataLegacy) return null;

  const [, giorno, mese, anno] = dataLegacy;
  return new Date(Number(anno), Number(mese) - 1, Number(giorno));
}

function speseDelMese(giriGruppo, dataRiferimento = new Date()) {
  const spese = new Map();

  giriGruppo.forEach(giro => {
    const dataGiro = dataDelGiro(giro);
    const importo = Number(giro.importo);
    if (
      !dataGiro ||
      dataGiro.getFullYear() !== dataRiferimento.getFullYear() ||
      dataGiro.getMonth() !== dataRiferimento.getMonth() ||
      giro.importo === null ||
      giro.importo === undefined ||
      !Number.isFinite(importo) ||
      importo < 0 ||
      !giro.pagante
    ) {
      return;
    }

    const chiave = normalizzaNome(giro.pagante);
    const spesa = spese.get(chiave) || { nome: giro.pagante, centesimi: 0 };
    spesa.centesimi += Math.round(importo * 100);
    spese.set(chiave, spesa);
  });

  return [...spese.values()].sort((a, b) => a.centesimi - b.centesimi);
}

function membriUnici(membri) {
  const nomiVisti = new Set();
  return membri
    .map(nome => nome.trim())
    .filter(nome => {
      const nomeNormalizzato = normalizzaNome(nome);
      if (!nomeNormalizzato || nomiVisti.has(nomeNormalizzato)) return false;
      nomiVisti.add(nomeNormalizzato);
      return true;
    });
}

coinquiliniCasa = membriUnici(coinquiliniCasa);

function chiaveMese(data) {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
}

function riepilogoSpeseCasa(speseMese) {
  const persone = new Map();
  const personaPerNome = nome => {
    const chiave = normalizzaNome(nome);
    if (!persone.has(chiave)) {
      persone.set(chiave, { nome, pagatoCentesimi: 0, saldoCentesimi: 0 });
    }
    return persone.get(chiave);
  };

  speseMese.forEach(spesa => {
    const importoCentesimi = Number(spesa.importoCentesimi);
    if (!Number.isSafeInteger(importoCentesimi) || importoCentesimi <= 0 || !spesa.pagante) return;

    personaPerNome(spesa.pagante).pagatoCentesimi += importoCentesimi;
    personaPerNome(spesa.pagante).saldoCentesimi += importoCentesimi;

    const partecipanti = Array.isArray(spesa.partecipanti)
      ? membriUnici(spesa.partecipanti)
      : [];
    if (partecipanti.length === 0) return;

    const quotaBase = Math.floor(importoCentesimi / partecipanti.length);
    let centesimiAvanzati = importoCentesimi % partecipanti.length;
    partecipanti.forEach(nome => {
      const quota = quotaBase + (centesimiAvanzati > 0 ? 1 : 0);
      centesimiAvanzati = Math.max(0, centesimiAvanzati - 1);
      personaPerNome(nome).saldoCentesimi -= quota;
    });
  });

  return [...persone.values()].sort((a, b) => a.nome.localeCompare(b.nome, navigator.language || 'it'));
}

function aggiornaSpeseCasa() {
  roommatesList.replaceChildren();
  houseExpensePayer.replaceChildren();

  const opzionePredefinita = document.createElement('option');
  opzionePredefinita.value = '';
  opzionePredefinita.textContent = coinquiliniCasa.length > 0
    ? 'Seleziona chi ha pagato...'
    : 'Aggiungi prima i coinquilini';
  houseExpensePayer.appendChild(opzionePredefinita);

  if (coinquiliniCasa.length === 0) {
    const nessunCoinquilino = document.createElement('li');
    nessunCoinquilino.className = 'list-group-item bg-transparent text-secondary text-center px-0';
    nessunCoinquilino.textContent = 'Aggiungi i coinquilini per iniziare.';
    roommatesList.appendChild(nessunCoinquilino);
  } else {
    coinquiliniCasa.forEach(nome => {
      const opzione = document.createElement('option');
      opzione.value = nome;
      opzione.textContent = nome;
      houseExpensePayer.appendChild(opzione);

      const elemento = document.createElement('li');
      elemento.className = 'list-group-item bg-transparent text-white border-secondary d-flex justify-content-between align-items-center px-0';

      const etichetta = document.createElement('span');
      etichetta.textContent = nome;

      const rimuovi = document.createElement('button');
      rimuovi.className = 'btn btn-outline-danger btn-sm border-0';
      rimuovi.type = 'button';
      rimuovi.textContent = 'Rimuovi';
      rimuovi.setAttribute('aria-label', `Rimuovi ${nome} dai coinquilini`);
      rimuovi.addEventListener('click', () => {
        if (!confirm(`Rimuovere ${nome} dall'elenco? Le spese già registrate resteranno invariate.`)) return;
        coinquiliniCasa = coinquiliniCasa.filter(
          coinquilino => normalizzaNome(coinquilino) !== normalizzaNome(nome)
        );
        localStorage.setItem('coinquiliniCasa', JSON.stringify(coinquiliniCasa));
        aggiornaSpeseCasa();
      });

      elemento.append(etichetta, rimuovi);
      roommatesList.appendChild(elemento);
    });
  }

  saveHouseExpenseButton.disabled = coinquiliniCasa.length === 0;
  aggiornaRiepilogoSpeseCasa();
  aggiornaCronologiaSpeseCasa();
}

function aggiornaRiepilogoSpeseCasa() {
  const meseSelezionato = houseExpenseMonth.value;
  const meseLabel = /^\d{4}-\d{2}$/.test(meseSelezionato)
    ? new Intl.DateTimeFormat(navigator.language || 'it-IT', {
      month: 'long',
      year: 'numeric'
    }).format(new Date(`${meseSelezionato}-01T12:00:00`))
    : '';

  const speseMese = speseCasa.filter(spesa => spesa.mese === meseSelezionato);
  const totaleCentesimi = speseMese.reduce((totale, spesa) => {
    const importo = Number(spesa.importoCentesimi);
    return totale + (Number.isSafeInteger(importo) && importo > 0 ? importo : 0);
  }, 0);

  houseExpenseMonthTotal.textContent = `${meseLabel} · Totale ${formatoImporto.format(totaleCentesimi / 100)}`;
  houseExpenseBalances.replaceChildren();

  if (speseMese.length === 0) {
    const nessunaSpesa = document.createElement('li');
    nessunaSpesa.className = 'list-group-item bg-transparent text-secondary text-center px-0';
    nessunaSpesa.textContent = 'Nessuna spesa registrata in questo mese.';
    houseExpenseBalances.appendChild(nessunaSpesa);
    return;
  }

  riepilogoSpeseCasa(speseMese).forEach(persona => {
    const elemento = document.createElement('li');
    elemento.className = 'list-group-item bg-transparent text-white border-secondary px-0';

    const riga = document.createElement('div');
    riga.className = 'd-flex justify-content-between align-items-center';
    const nome = document.createElement('strong');
    nome.textContent = persona.nome;
    const pagato = document.createElement('span');
    pagato.textContent = `Pagato ${formatoImporto.format(persona.pagatoCentesimi / 100)}`;
    riga.append(nome, pagato);

    const saldo = document.createElement('small');
    saldo.className = persona.saldoCentesimi > 0
      ? 'text-success'
      : persona.saldoCentesimi < 0
        ? 'text-warning'
        : 'text-secondary';
    saldo.textContent = persona.saldoCentesimi > 0
      ? `Deve ricevere ${formatoImporto.format(persona.saldoCentesimi / 100)}`
      : persona.saldoCentesimi < 0
        ? `Deve dare ${formatoImporto.format(Math.abs(persona.saldoCentesimi) / 100)}`
        : 'In pari';

    elemento.append(riga, saldo);
    houseExpenseBalances.appendChild(elemento);
  });
}

function aggiornaCronologiaSpeseCasa() {
  houseExpenseHistory.replaceChildren();
  if (speseCasa.length === 0) {
    const nessunaSpesa = document.createElement('li');
    nessunaSpesa.className = 'list-group-item bg-transparent text-secondary text-center';
    nessunaSpesa.textContent = 'Nessuna spesa registrata';
    houseExpenseHistory.appendChild(nessunaSpesa);
    return;
  }

  [...speseCasa]
    .sort((a, b) => new Date(b.dataISO) - new Date(a.dataISO))
    .forEach(spesa => {
      const elemento = document.createElement('li');
      elemento.className = 'list-group-item bg-transparent text-white border-secondary d-flex justify-content-between align-items-center gap-2 px-0';

      const dettagli = document.createElement('div');
      const categoria = document.createElement('strong');
      categoria.textContent = spesa.categoria;
      const pagante = document.createElement('div');
      pagante.className = 'small';
      pagante.textContent = `Pagato da ${spesa.pagante}${spesa.descrizione ? ` · ${spesa.descrizione}` : ''}`;
      const data = document.createElement('small');
      data.className = 'text-secondary';
      data.textContent = new Date(spesa.dataISO).toLocaleString(navigator.language || 'it-IT');
      dettagli.append(categoria, pagante, data);

      const azioni = document.createElement('div');
      azioni.className = 'text-end flex-shrink-0';
      const importo = document.createElement('strong');
      importo.className = 'd-block';
      importo.textContent = formatoImporto.format(Number(spesa.importoCentesimi) / 100);
      const rimuovi = document.createElement('button');
      rimuovi.className = 'btn btn-outline-danger btn-sm border-0 px-1';
      rimuovi.type = 'button';
      rimuovi.textContent = 'Elimina';
      rimuovi.addEventListener('click', () => {
        if (!confirm('Vuoi eliminare questa spesa?')) return;
        speseCasa = speseCasa.filter(item => Number(item.id) !== Number(spesa.id));
        localStorage.setItem('speseCasa', JSON.stringify(speseCasa));
        aggiornaSpeseCasa();
      });
      azioni.append(importo, rimuovi);

      elemento.append(dettagli, azioni);
      houseExpenseHistory.appendChild(elemento);
    });
}

function inizialiPartecipante(nome) {
  const parole = nome.trim().split(/\s+/).filter(Boolean);
  if (parole.length === 0) return '🍻';
  return parole.length > 1
    ? `${parole[0][0]}${parole[parole.length - 1][0]}`.toLocaleUpperCase('it-IT')
    : parole[0].slice(0, 2).toLocaleUpperCase('it-IT');
}

function aggiornaAvatar(elemento, nome, foto) {
  elemento.setAttribute('aria-label', nome ? `Foto di ${nome}` : 'Nessun partecipante');
  if (foto) {
    const immagine = document.createElement('img');
    immagine.src = foto;
    immagine.alt = '';
    elemento.replaceChildren(immagine);
  } else {
    elemento.textContent = inizialiPartecipante(nome || '');
  }
}

function dimensioniImmagineRitaglio() {
  const dimensione = photoCropCanvas.width;
  const scalaBase = Math.max(
    dimensione / immagineInRitaglio.width,
    dimensione / immagineInRitaglio.height
  ) * scalaRitaglio;
  return {
    larghezza: immagineInRitaglio.width * scalaBase,
    altezza: immagineInRitaglio.height * scalaBase
  };
}

function limitaPosizioneRitaglio() {
  const dimensione = photoCropCanvas.width;
  const dimensioni = dimensioniImmagineRitaglio();
  posizioneRitaglio.x = Math.min(0, Math.max(dimensione - dimensioni.larghezza, posizioneRitaglio.x));
  posizioneRitaglio.y = Math.min(0, Math.max(dimensione - dimensioni.altezza, posizioneRitaglio.y));
}

function disegnaAnteprimaRitaglio() {
  const dimensione = photoCropCanvas.width;
  const dimensioni = dimensioniImmagineRitaglio();
  limitaPosizioneRitaglio();
  photoCropContext.clearRect(0, 0, dimensione, dimensione);
  photoCropContext.drawImage(
    immagineInRitaglio,
    posizioneRitaglio.x,
    posizioneRitaglio.y,
    dimensioni.larghezza,
    dimensioni.altezza
  );
}

function preparaFotoPartecipante(file, nome) {
  if (!file.type.startsWith('image/')) {
    alert('Seleziona un file immagine.');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    alert('La foto deve essere più piccola di 10 MB.');
    return;
  }

  const lettore = new FileReader();
  lettore.onerror = () => alert('Impossibile leggere il file selezionato.');
  lettore.onload = () => {
    const immagine = new Image();
    immagine.onerror = () => alert('Impossibile caricare questa immagine. Prova con un altro file.');
    immagine.onload = () => {
      immagineInRitaglio = immagine;
      membroFotoInAttesa = nome;
      scalaRitaglio = 1;
      photoCropZoom.value = '1';
      const dimensioni = dimensioniImmagineRitaglio();
      posizioneRitaglio = {
        x: (photoCropCanvas.width - dimensioni.larghezza) / 2,
        y: (photoCropCanvas.height - dimensioni.altezza) / 2
      };
      disegnaAnteprimaRitaglio();
      modaleRitaglioFoto.show();
    };
    immagine.src = lettore.result;
  };
  lettore.readAsDataURL(file);
}

photoCropZoom.addEventListener('input', () => {
  const dimensioniPrecedenti = dimensioniImmagineRitaglio();
  const centro = {
    x: posizioneRitaglio.x + dimensioniPrecedenti.larghezza / 2,
    y: posizioneRitaglio.y + dimensioniPrecedenti.altezza / 2
  };
  scalaRitaglio = Number(photoCropZoom.value);
  const nuoveDimensioni = dimensioniImmagineRitaglio();
  posizioneRitaglio = {
    x: centro.x - nuoveDimensioni.larghezza / 2,
    y: centro.y - nuoveDimensioni.altezza / 2
  };
  disegnaAnteprimaRitaglio();
});

photoCropCanvas.addEventListener('pointerdown', (event) => {
  if (!immagineInRitaglio) return;
  const rect = photoCropCanvas.getBoundingClientRect();
  const fattore = photoCropCanvas.width / rect.width;
  trascinamentoRitaglio = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    cropX: posizioneRitaglio.x,
    cropY: posizioneRitaglio.y,
    fattore
  };
  photoCropCanvas.setPointerCapture(event.pointerId);
});

photoCropCanvas.addEventListener('pointermove', (event) => {
  if (!trascinamentoRitaglio || trascinamentoRitaglio.pointerId !== event.pointerId) return;
  posizioneRitaglio = {
    x: trascinamentoRitaglio.cropX + (event.clientX - trascinamentoRitaglio.x) * trascinamentoRitaglio.fattore,
    y: trascinamentoRitaglio.cropY + (event.clientY - trascinamentoRitaglio.y) * trascinamentoRitaglio.fattore
  };
  disegnaAnteprimaRitaglio();
});

photoCropCanvas.addEventListener('pointerup', () => {
  trascinamentoRitaglio = null;
});

photoCropCanvas.addEventListener('pointercancel', () => {
  trascinamentoRitaglio = null;
});

btnSaveCroppedPhoto.addEventListener('click', () => {
  if (!immagineInRitaglio || !membroFotoInAttesa) return;
  let fotoRitagliata;
  try {
    fotoRitagliata = photoCropCanvas.toDataURL('image/jpeg', 0.82);
  } catch {
    alert('Impossibile salvare questa foto. Prova con un file JPEG, PNG o WebP.');
    return;
  }
  fotoMembriTemporanee[normalizzaNome(membroFotoInAttesa)] = fotoRitagliata;
  modaleRitaglioFoto.hide();
  aggiornaBadgeMembri();
});

document.getElementById('photoCropModal').addEventListener('hidden.bs.modal', () => {
  immagineInRitaglio = null;
  membroFotoInAttesa = null;
  trascinamentoRitaglio = null;
});

function fotoMembriSalvate(membri) {
  const foto = {};
  membriUnici(membri).forEach(nome => {
    const chiave = normalizzaNome(nome);
    if (fotoMembriTemporanee[chiave]) foto[chiave] = fotoMembriTemporanee[chiave];
  });
  return foto;
}

function fotoPartecipante(gruppo, nome) {
  return gruppo && gruppo.fotoMembri ? gruppo.fotoMembri[normalizzaNome(nome)] : null;
}

function calcolaProssimoTurno(membri, giriGruppo) {
  const conteggi = membri.map(amico => {
    const nomeNormalizzato = normalizzaNome(amico);
    const giriPersona = giriGruppo.filter(g => normalizzaNome(g.pagante) === nomeNormalizzato);
    return {
      amico,
      conteggio: giriPersona.length,
      ultimoGiroIndice: giriGruppo.reduce(
        (ultimoIndice, giro, indice) => normalizzaNome(giro.pagante) === nomeNormalizzato ? indice : ultimoIndice,
        -1
      )
    };
  });

  if (conteggi.length === 0) {
    return { partecipantiInTurno: [], paganteConsigliato: null };
  }

  const minimoGiri = Math.min(...conteggi.map(({ conteggio }) => conteggio));
  const partecipantiInTurno = conteggi
    .filter(({ conteggio }) => conteggio === minimoGiri)
    .sort((a, b) => a.ultimoGiroIndice - b.ultimoGiroIndice);

  return {
    partecipantiInTurno: partecipantiInTurno.map(({ amico }) => amico),
    paganteConsigliato: partecipantiInTurno[0].amico
  };
}

// ==========================================
// 2. NAVIGAZIONE SCHERMATE (VISTE)
// ==========================================
function switchView(activeView, activeBtn) {
  if (!viewHome || !viewGroups || !viewHistory || !viewHouseExpenses) return;

  [viewHome, viewGroups, viewHistory, viewHouseExpenses].forEach(view => view.classList.add('d-none'));

  activeView.classList.remove('d-none');

  [navHome, navGroups, navHistory, navHouseExpenses].forEach(btn => {
    if (btn) {
      btn.classList.remove('text-warning');
      btn.classList.add('text-secondary');
    }
  });

  if (activeBtn) {
    activeBtn.classList.remove('text-secondary');
    activeBtn.classList.add('text-warning');
  }
}

if (navHome) navHome.addEventListener('click', () => switchView(viewHome, navHome));
if (navGroups) navGroups.addEventListener('click', () => switchView(viewGroups, navGroups));
if (navHistory) navHistory.addEventListener('click', () => switchView(viewHistory, navHistory));
if (navHouseExpenses) navHouseExpenses.addEventListener('click', () => {
  switchView(viewHouseExpenses, navHouseExpenses);
  aggiornaSpeseCasa();
});

if (roommateForm) {
  roommateForm.addEventListener('submit', event => {
    event.preventDefault();
    const nome = roommateNameInput.value.trim();
    if (!nome) return;

    if (coinquiliniCasa.some(coinquilino => normalizzaNome(coinquilino) === normalizzaNome(nome))) {
      alert('Questo coinquilino è già nell’elenco.');
      return;
    }

    coinquiliniCasa.push(nome);
    localStorage.setItem('coinquiliniCasa', JSON.stringify(coinquiliniCasa));
    roommateForm.reset();
    aggiornaSpeseCasa();
  });
}

if (householdExpenseForm) {
  householdExpenseForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!houseExpenseCategory.value) {
      alert('Seleziona una categoria dalla barra in alto.');
      houseExpenseCategoryButtons[0].focus();
      return;
    }
    if (!householdExpenseForm.reportValidity()) return;

    const importoCentesimi = Math.round(houseExpenseAmount.valueAsNumber * 100);
    if (!Number.isSafeInteger(importoCentesimi) || importoCentesimi <= 0) {
      alert('Inserisci un importo valido maggiore di zero.');
      houseExpenseAmount.focus();
      return;
    }

    const dataCorrente = new Date();
    const nuovaSpesa = {
      id: Date.now(),
      categoria: houseExpenseCategory.value,
      descrizione: houseExpenseDescription.value.trim(),
      pagante: houseExpensePayer.value,
      importoCentesimi,
      dataISO: dataCorrente.toISOString(),
      mese: chiaveMese(dataCorrente),
      partecipanti: [...coinquiliniCasa]
    };

    speseCasa.push(nuovaSpesa);
    localStorage.setItem('speseCasa', JSON.stringify(speseCasa));
    householdExpenseForm.reset();
    houseExpenseMonth.value = chiaveMese(dataCorrente);
    aggiornaSpeseCasa();
  });
}

if (houseExpenseMonth) {
  houseExpenseMonth.addEventListener('change', aggiornaRiepilogoSpeseCasa);
}

// ==========================================
// 3. GESTIONE PARTECIPANTI TEMPORANEI
// ==========================================
function aggiungiAmicoTemporaneo() {
  const nomeAmico = memberNameInput.value.trim();
  if (nomeAmico === "") return;
  if (membriTemporanei.some(amico => normalizzaNome(amico) === normalizzaNome(nomeAmico))) {
    alert("Questo partecipante è già presente nel gruppo.");
    return;
  }

  membriTemporanei.push(nomeAmico);
  memberNameInput.value = "";
  aggiornaBadgeMembri();
}

if (btnAddMember) {
  btnAddMember.addEventListener('click', (e) => {
    e.preventDefault();
    aggiungiAmicoTemporaneo();
  });
}

if (memberNameInput) {
  memberNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      aggiungiAmicoTemporaneo();
    }
  });
}

function rimuoviMembroTemporaneo(index) {
  delete fotoMembriTemporanee[normalizzaNome(membriTemporanei[index])];
  membriTemporanei.splice(index, 1);
  aggiornaBadgeMembri();
}

function modificaMembroTemporaneo(index) {
  const vecchioNome = membriTemporanei[index];
  const nuovoNome = prompt("Modifica il nome del partecipante:", vecchioNome);
  if (nuovoNome === null || nuovoNome.trim() === "") return;
  const nomeModificato = nuovoNome.trim();
  if (membriTemporanei.some((amico, indice) =>
    indice !== index && normalizzaNome(amico) === normalizzaNome(nomeModificato)
  )) {
    alert("Questo partecipante è già presente nel gruppo.");
    return;
  }

  const vecchiaChiave = normalizzaNome(vecchioNome);
  const nuovaChiave = normalizzaNome(nomeModificato);
  if (fotoMembriTemporanee[vecchiaChiave]) {
    fotoMembriTemporanee[nuovaChiave] = fotoMembriTemporanee[vecchiaChiave];
    delete fotoMembriTemporanee[vecchiaChiave];
  }
  membriTemporanei[index] = nomeModificato;
  aggiornaBadgeMembri();
}

function scegliFotoMembro(nome) {
  membroFotoInAttesa = nome;
  memberPhotoInput.click();
}

function rimuoviFotoMembro(nome) {
  delete fotoMembriTemporanee[normalizzaNome(nome)];
  aggiornaBadgeMembri();
}

if (memberPhotoInput) {
  memberPhotoInput.addEventListener('change', () => {
    const file = memberPhotoInput.files[0];
    const nome = membroFotoInAttesa;
    membroFotoInAttesa = null;
    memberPhotoInput.value = '';
    if (file && nome) preparaFotoPartecipante(file, nome);
  });
}

function aggiornaBadgeMembri() {
  tempMembersList.innerHTML = "";
  membriTemporanei.forEach((amico, idx) => {
    const badge = document.createElement('span');
    badge.className = "badge bg-secondary d-inline-flex align-items-center gap-2 p-2";
    const nome = document.createElement('span');
    nome.className = 'member-name';
    nome.style.cursor = 'pointer';
    nome.title = 'Clicca per modificare';
    nome.textContent = `${amico} ✏️`;
    nome.addEventListener('click', () => modificaMembroTemporaneo(idx));

    const fotoButton = document.createElement('button');
    fotoButton.type = 'button';
    fotoButton.className = 'btn btn-sm btn-outline-light border-0 p-0';
    fotoButton.textContent = fotoMembriTemporanee[normalizzaNome(amico)] ? '📷✓' : '📷';
    fotoButton.title = fotoMembriTemporanee[normalizzaNome(amico)] ? 'Modifica foto' : 'Aggiungi foto';
    fotoButton.setAttribute('aria-label', `${fotoButton.title} di ${amico}`);
    fotoButton.addEventListener('click', () => scegliFotoMembro(amico));

    badge.append(nome, fotoButton);
    if (fotoMembriTemporanee[normalizzaNome(amico)]) {
      const rimuoviFotoButton = document.createElement('button');
      rimuoviFotoButton.type = 'button';
      rimuoviFotoButton.className = 'btn btn-sm btn-outline-light border-0 p-0';
      rimuoviFotoButton.textContent = '×';
      rimuoviFotoButton.title = 'Rimuovi foto';
      rimuoviFotoButton.setAttribute('aria-label', `Rimuovi la foto di ${amico}`);
      rimuoviFotoButton.addEventListener('click', () => rimuoviFotoMembro(amico));
      badge.appendChild(rimuoviFotoButton);
    }

    const rimuoviButton = document.createElement('button');
    rimuoviButton.type = 'button';
    rimuoviButton.className = 'btn-close btn-close-white';
    rimuoviButton.style.fontSize = '0.65rem';
    rimuoviButton.setAttribute('aria-label', 'Rimuovi partecipante');
    rimuoviButton.addEventListener('click', () => rimuoviMembroTemporaneo(idx));
    badge.appendChild(rimuoviButton);

    tempMembersList.appendChild(badge);
  });
}

// ==========================================
// 4. CREAZIONE, MODIFICA E CANCELLAZIONE GRUPPI
// ==========================================
if (btnCreateGroup) {
  btnCreateGroup.addEventListener('click', () => {
    const nomeGruppo = groupNameInput.value.trim();

    if (nomeGruppo === "" || membriTemporanei.length === 0) {
      alert("Inserisci un nome per il gruppo e almeno un amico!");
      return;
    }

    if (modalitaModificaId !== null) {
      // MODIFICA GRUPPO ESISTENTE
      const gruppoIndex = gruppi.findIndex(g => Number(g.id) === Number(modalitaModificaId));
      if (gruppoIndex !== -1) {
        gruppi[gruppoIndex].nome = nomeGruppo;
        gruppi[gruppoIndex].membri = membriUnici(membriTemporanei);
        gruppi[gruppoIndex].fotoMembri = fotoMembriSalvate(membriTemporanei);
      }
    } else {
      // CREAZIONE NUOVO GRUPPO
      const nuovoGruppo = {
        id: Date.now(),
        nome: nomeGruppo,
        membri: membriUnici(membriTemporanei),
        fotoMembri: fotoMembriSalvate(membriTemporanei)
      };

      gruppi.push(nuovoGruppo);
      gruppoAttivoId = nuovoGruppo.id;
    }

    localStorage.setItem('gruppiChiOffre', JSON.stringify(gruppi));
    localStorage.setItem('gruppoAttivoId', gruppoAttivoId);

    resetFormGruppo();
    aggiornaInterfaccia();
  });
}

function resetFormGruppo() {
  modalitaModificaId = null;
  groupNameInput.value = "";
  memberNameInput.value = "";
  membriTemporanei = [];
  fotoMembriTemporanee = {};
  tempMembersList.innerHTML = "";
  btnCreateGroup.textContent = "💾 Salva Gruppo";
  groupFormTitle.textContent = "Crea gruppo";
  groupFormCard.classList.add('d-none');
}

function apriFormGruppo() {
  resetFormGruppo();
  groupFormCard.classList.remove('d-none');
  setTimeout(() => groupFormCard.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  setTimeout(() => groupNameInput.focus(), 350);
}

if (btnOpenCreateGroup) {
  btnOpenCreateGroup.addEventListener('click', apriFormGruppo);
}

if (btnCancelGroupForm) {
  btnCancelGroupForm.addEventListener('click', resetFormGruppo);
}

function avviaModificaGruppo(idGruppo) {
  const gruppo = gruppi.find(g => Number(g.id) === Number(idGruppo));
  if (!gruppo) return;

  groupFormCard.classList.remove('d-none');
  groupFormTitle.textContent = "Modifica gruppo";
  modalitaModificaId = gruppo.id;
  groupNameInput.value = gruppo.nome;
  membriTemporanei = membriUnici(gruppo.membri);
  fotoMembriTemporanee = { ...(gruppo.fotoMembri || {}) };

  btnCreateGroup.textContent = "✏️ Salva Modifiche";

  aggiornaBadgeMembri();
  setTimeout(() => groupFormCard.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
}

function selezionaGruppo(id) {
  gruppoAttivoId = id;
  localStorage.setItem('gruppoAttivoId', gruppoAttivoId);
  aggiornaInterfaccia();
}

function eliminaGruppo(idDaEliminare) {
  if (!confirm("Sei sicuro di voler eliminare questo gruppo e tutta la sua cronologia?")) {
    return;
  }

  gruppi = gruppi.filter(g => Number(g.id) !== Number(idDaEliminare));
  giri = giri.filter(g => Number(g.gruppoId) !== Number(idDaEliminare));

  if (Number(gruppoAttivoId) === Number(idDaEliminare)) {
    gruppoAttivoId = gruppi.length > 0 ? gruppi[0].id : null;
  }

  localStorage.setItem('gruppiChiOffre', JSON.stringify(gruppi));
  localStorage.setItem('giriChiOffre', JSON.stringify(giri));

  if (gruppoAttivoId) {
    localStorage.setItem('gruppoAttivoId', gruppoAttivoId);
  } else {
    localStorage.removeItem('gruppoAttivoId');
  }

  if (Number(modalitaModificaId) === Number(idDaEliminare)) {
    resetFormGruppo();
  }

  aggiornaInterfaccia();
}

// ==========================================
// 5. REGISTRAZIONE E CANCELLAZIONE GIRO
// ==========================================
if (btnRecord) {
  btnRecord.addEventListener('click', () => {
    const chiPaga = payerSelect.value;
    const importoPagato = amountInput.valueAsNumber;

    if (!chiPaga) {
      alert("Seleziona chi offre il giro!");
      return;
    }

    if (!amountInput.checkValidity() || !Number.isFinite(importoPagato) || importoPagato < 0.01) {
      alert("Inserisci un importo valido maggiore di zero.");
      amountInput.focus();
      return;
    }

    const dataCorrente = new Date();
    const dataOraAttuale = dataCorrente.toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const nuovoGiro = {
      id: Date.now(),
      gruppoId: Number(gruppoAttivoId),
      pagante: chiPaga,
      orario: dataOraAttuale,
      dataISO: dataCorrente.toISOString(),
      importo: importoPagato
    };

    giri.push(nuovoGiro);
    localStorage.setItem('giriChiOffre', JSON.stringify(giri));

    payerSelect.value = "";
    amountInput.value = "";
    aggiornaInterfaccia();
  });
}

function resettaRoulette() {
  if (timerRoulette !== null) clearTimeout(timerRoulette);
  timerRoulette = null;
  rouletteInCorso = false;
  if (!btnRoulette || !rouletteResult) return;

  rouletteResult.classList.remove('is-winner');
  rouletteResult.setAttribute('aria-busy', 'false');
  rouletteResult.textContent = 'Pronto per l’estrazione?';
  btnRoulette.textContent = '🎰 SFORTUNA / ROULETTE';
  btnRoulette.disabled = false;
}

function avviaRoulette() {
  const gruppoCorrente = gruppi.find(g => Number(g.id) === Number(gruppoAttivoId));
  const partecipanti = gruppoCorrente ? membriUnici(gruppoCorrente.membri) : [];
  if (!btnRoulette || !rouletteResult || partecipanti.length === 0 || rouletteInCorso) return;

  rouletteInCorso = true;
  btnRoulette.disabled = true;
  rouletteResult.classList.remove('is-winner');
  rouletteResult.setAttribute('aria-busy', 'true');

  const vincitore = partecipanti[Math.floor(Math.random() * partecipanti.length)];
  const scattiMassimi = 24;
  let scatto = 0;

  function mostraProssimoNome() {
    const estrazioneConclusa = scatto === scattiMassimi;
    const nomeMostrato = estrazioneConclusa
      ? vincitore
      : partecipanti[Math.floor(Math.random() * partecipanti.length)];
    rouletteResult.textContent = estrazioneConclusa
      ? `🎉 ${vincitore} offre il prossimo giro! 🎉`
      : `🍻 ${nomeMostrato} 🍻`;

    if (estrazioneConclusa) {
      timerRoulette = null;
      rouletteInCorso = false;
      rouletteResult.classList.add('is-winner');
      rouletteResult.setAttribute('aria-busy', 'false');
      payerSelect.value = vincitore;
      btnRoulette.textContent = '🎰 ESTRAI DI NUOVO';
      btnRoulette.disabled = false;
      return;
    }

    const progresso = scatto / scattiMassimi;
    const ritardo = 55 + Math.round(300 * progresso ** 3);
    scatto++;
    timerRoulette = setTimeout(mostraProssimoNome, ritardo);
  }

  mostraProssimoNome();
}

if (btnRoulette) {
  btnRoulette.addEventListener('click', avviaRoulette);
}

function eliminaSingoloGiro(idGiro) {
  if (!confirm("Vuoi cancellare questo giro registrato per errore?")) {
    return;
  }

  giri = giri.filter(g => Number(g.id) !== Number(idGiro));
  localStorage.setItem('giriChiOffre', JSON.stringify(giri));

  aggiornaInterfaccia();
}

// ==========================================
// 6. RENDERING E REFRESH INTERFACCIA
// ==========================================
function aggiornaInterfaccia() {
  resettaRoulette();
  const gruppoCorrente = gruppi.find(g => Number(g.id) === Number(gruppoAttivoId));

  // A. Lista Gruppi salvati
  groupsList.innerHTML = "";
  if (gruppi.length === 0) {
    groupsList.innerHTML = '<li class="list-group-item bg-transparent text-secondary text-center">Nessun gruppo creato</li>';
  } else {
    gruppi.forEach(g => {
      const isAttivo = Number(g.id) === Number(gruppoAttivoId);

      const li = document.createElement('li');
      li.className = "list-group-item bg-transparent text-white border-secondary d-flex justify-content-between align-items-center py-2 px-1";

      li.innerHTML = `
        <div class="flex-grow-1" style="cursor: pointer;">
          <strong>${g.nome}</strong>
          <br><small class="text-secondary">${membriUnici(g.membri).join(', ')}</small>
        </div>
        <div class="d-flex align-items-center gap-1">
          <span class="badge ${isAttivo ? 'bg-warning text-dark' : 'bg-secondary'} select-badge" style="cursor: pointer;">
            ${isAttivo ? 'Attivo' : 'Seleziona'}
          </span>
          <button class="btn btn-outline-warning btn-sm border-0 edit-btn px-2" title="Modifica gruppo">
            ✏️
          </button>
          <button class="btn btn-outline-danger btn-sm border-0 delete-btn px-2" title="Elimina gruppo">
            🗑️
          </button>
        </div>
      `;

      const selectArea = li.querySelector('.flex-grow-1');
      const selectBadge = li.querySelector('.select-badge');
      const editBtn = li.querySelector('.edit-btn');
      const deleteBtn = li.querySelector('.delete-btn');

      const handleSelect = () => selezionaGruppo(g.id);
      selectArea.addEventListener('click', handleSelect);
      selectBadge.addEventListener('click', handleSelect);

      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        avviaModificaGruppo(g.id);
      });

      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        eliminaGruppo(g.id);
      });

      groupsList.appendChild(li);
    });
  }

  // B. Popola la select dei paganti nella Home
  payerSelect.innerHTML = '<option value="">Seleziona chi paga...</option>';

  // C. Filtra i giri per il gruppo attivo
  const giriGruppo = giri.filter(g => Number(g.gruppoId) === Number(gruppoAttivoId));
  const membriCorrenti = gruppoCorrente ? membriUnici(gruppoCorrente.membri) : [];
  if (btnRoulette) btnRoulette.disabled = membriCorrenti.length === 0;
  if (rouletteResult && membriCorrenti.length === 0) {
    rouletteResult.textContent = 'Crea un gruppo per iniziare.';
  }
  const { paganteConsigliato } = calcolaProssimoTurno(membriCorrenti, giriGruppo);

  membriCorrenti.forEach(amico => {
    const option = document.createElement('option');
    option.value = amico;
    option.textContent = amico;
    payerSelect.appendChild(option);
  });
  payerSelect.value = paganteConsigliato || "";

  if (todayPayerName) {
    todayPayerName.textContent = paganteConsigliato || "Crea un gruppo per iniziare";
    aggiornaAvatar(
      todayPayerAvatar,
      paganteConsigliato,
      fotoPartecipante(gruppoCorrente, paganteConsigliato)
    );
  }

  // D. Card Ultimo Giro
  if (giriGruppo.length > 0) {
    const ultimoGiro = giriGruppo[giriGruppo.length - 1];
    lastPayerName.innerHTML = `👑 ${ultimoGiro.pagante} 👑`;
    const importoUltimoGiro = Number(ultimoGiro.importo);
    const testoImporto = Number.isFinite(importoUltimoGiro)
      ? ` · ${formatoImporto.format(importoUltimoGiro)}`
      : '';
    lastPayerTime.textContent = `Registrato il ${ultimoGiro.orario}${testoImporto}`;
    const nomePagante = membriCorrenti.find(nome =>
      normalizzaNome(nome) === normalizzaNome(ultimoGiro.pagante)
    ) || ultimoGiro.pagante;
    aggiornaAvatar(lastPayerAvatar, nomePagante, fotoPartecipante(gruppoCorrente, nomePagante));
  } else {
    lastPayerName.innerHTML = `👑 Nessuno 👑`;
    lastPayerTime.textContent = `Nessun giro registrato`;
    aggiornaAvatar(lastPayerAvatar, null, null);
  }

  // E. Riepilogo Giri
  statsList.innerHTML = "";
  if (gruppoCorrente) {
    membriCorrenti.forEach(amico => {
      const conteggio = giriGruppo.filter(g => normalizzaNome(g.pagante) === normalizzaNome(amico)).length;
      statsList.innerHTML += `
        <li class="list-group-item bg-transparent text-white d-flex justify-content-between align-items-center border-secondary px-0">
          <span>${amico}</span>
          <span class="badge bg-warning text-dark rounded-pill">🍻 ${conteggio} ${conteggio === 1 ? 'giro' : 'giri'}</span>
        </li>
      `;
    });
  }

  // F. Spese registrate nel mese corrente
  const meseCorrente = new Intl.DateTimeFormat(navigator.language || 'it-IT', {
    month: 'long',
    year: 'numeric'
  }).format(new Date());
  monthlyStatsPeriod.textContent = meseCorrente;
  monthlyStatsList.innerHTML = '';
  const speseMese = speseDelMese(giriGruppo);

  if (speseMese.length === 0) {
    monthlyStatsList.innerHTML = `
      <li class="list-group-item bg-transparent text-secondary text-center px-0">
        Nessun importo registrato questo mese
      </li>
    `;
  } else {
    const spesaMassima = speseMese[speseMese.length - 1].centesimi;
    const spesaMinima = speseMese[0].centesimi;
    speseMese.forEach(spesa => {
      const li = document.createElement('li');
      li.className = 'list-group-item bg-transparent text-white d-flex justify-content-between align-items-center border-secondary px-0';

      const nome = document.createElement('span');
      nome.textContent = spesa.nome;

      const dettagli = document.createElement('span');
      dettagli.className = 'd-flex align-items-center flex-wrap justify-content-end gap-1';

      const totale = document.createElement('strong');
      totale.textContent = formatoImporto.format(spesa.centesimi / 100);
      dettagli.appendChild(totale);

      if (spesa.centesimi === spesaMassima) {
        const badgeMassima = document.createElement('span');
        badgeMassima.className = 'badge bg-warning text-dark';
        badgeMassima.textContent = 'Ha speso di più';
        dettagli.appendChild(badgeMassima);
      }

      if (spesa.centesimi === spesaMinima) {
        const badgeMinima = document.createElement('span');
        badgeMinima.className = 'badge bg-secondary';
        badgeMinima.textContent = 'Ha speso meno';
        dettagli.appendChild(badgeMinima);
      }

      li.append(nome, dettagli);
      monthlyStatsList.appendChild(li);
    });
  }

  // G. Cronologia Giri
  historyList.innerHTML = "";
  if (giriGruppo.length === 0) {
    historyList.innerHTML = '<li class="list-group-item bg-transparent text-secondary text-center">Nessun giro registrato</li>';
  } else {
    [...giriGruppo].reverse().forEach(g => {
      const li = document.createElement('li');
      li.className = "list-group-item bg-transparent text-white border-secondary d-flex justify-content-between align-items-center py-2 px-1";

      li.innerHTML = `
        <div>
          🍻 <strong>${g.pagante}</strong> ha offerto un giro
          <br><strong>${Number.isFinite(Number(g.importo)) ? formatoImporto.format(Number(g.importo)) : 'Importo non registrato'}</strong>
          <br><small class="text-secondary">Il ${g.orario}</small>
        </div>
        <button class="btn btn-outline-danger btn-sm border-0 delete-round-btn px-2" title="Elimina questo giro">
          Elimina
        </button>
      `;

      const deleteBtn = li.querySelector('.delete-round-btn');
      deleteBtn.addEventListener('click', () => {
        eliminaSingoloGiro(g.id);
      });

      historyList.appendChild(li);
    });
  }
}

// Avvio automatico all'apertura dell'app
aggiornaInterfaccia();
aggiornaSpeseCasa();