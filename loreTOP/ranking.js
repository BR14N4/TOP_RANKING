// CATÁLOGO DE CANCIONES (TØP reales + enlaces Apple Music + letras)
const SONGS = [
  { id: "stressed", title: "Stressed Out", appleMusicUrl: "https://embed.music.apple.com/us/album/stressed-out/1440828870?i=1440828878", lyrics: "I wish I found some better sounds no one's ever heard...\nI wish I had a better voice that sang some better words...\n\n(Letra completa: Stressed Out - Twenty One Pilots)\n\nMy name's Blurryface and I care what you think..." },
  { id: "ride", title: "Ride", appleMusicUrl: "https://embed.music.apple.com/us/album/ride/1440828870?i=1440828880", lyrics: "I just wanna stay in the sun where I find...\nI know it's hard sometimes...\n\nRiding through the city, windows down..." },
  { id: "heathens", title: "Heathens", appleMusicUrl: "https://embed.music.apple.com/us/album/heathens/1440835199?i=1440835202", lyrics: "All my friends are heathens, take it slow...\nWait for them to ask you who you know..." },
  { id: "carradio", title: "Car Radio", appleMusicUrl: "https://embed.music.apple.com/us/album/car-radio/1440828870?i=1440828891", lyrics: "I have these thoughts, so often I ought...\nTo replace that slot with what I once bought..." },
  { id: "chlorine", title: "Chlorine", appleMusicUrl: "https://embed.music.apple.com/us/album/chlorine/1440934225?i=1440934577", lyrics: "Sippin' on straight chlorine...\nLet the vibe slide over me..." },
  { id: "jumpsuit", title: "Jumpsuit", appleMusicUrl: "https://embed.music.apple.com/us/album/jumpsuit/1440934225?i=1440934576", lyrics: "Jumpsuit, Jumpsuit cover me...\nCover me, cover me..." },
  { id: "levitate", title: "Levitate", appleMusicUrl: "https://embed.music.apple.com/us/album/levitate/1440934225?i=1440934578", lyrics: "I got a pet cheetah down in my basement...\nI raised him, and he calls me his master..." },
  { id: "myblood", title: "My Blood", appleMusicUrl: "https://embed.music.apple.com/us/album/my-blood/1440934225?i=1440934593", lyrics: "Stay with me, my blood...\nYou don't need to run..." },
  { id: "shyaway", title: "Shy Away", appleMusicUrl: "https://embed.music.apple.com/us/album/shy-away/1562864248?i=1562864250", lyrics: "Don't you shy away...\nManifest a ceiling, when you shy away..." },
  { id: "saturday", title: "Saturday", appleMusicUrl: "https://embed.music.apple.com/us/album/saturday/1562864248?i=1562864270", lyrics: "Slow down on Saturday...\nI don't wanna be somebody else..." }
];

// Estado del ranking
let ranking = [];

// Inicializar
function loadRanking() {
  const stored = localStorage.getItem("top_ranking_v2");
  if (stored) {
    ranking = JSON.parse(stored);2
    // Asegurar que todas las canciones existan
    for (let s of SONGS) {
      if (!ranking.find(r => r.songId === s.id)) {
        ranking.push({ songId: s.id, puesto: null });
      }
    }
  } else {
    ranking = SONGS.map(s => ({ songId: s.id, puesto: null }));
  }
  sortRanking();
  saveRanking();
}

function sortRanking() {
  ranking.sort((a, b) => {
    if (a.puesto === null && b.puesto === null) return 0;
    if (a.puesto === null) return 1;
    if (b.puesto === null) return -1;
    return a.puesto - b.puesto;
  });
}

function saveRanking() {
  localStorage.setItem("top_ranking_v2", JSON.stringify(ranking));
}

// Reproductor Apple Music
const playerFrame = document.getElementById("appleMusicPlayer");
function playSong(appleUrl) {
  if (playerFrame) {
    playerFrame.src = appleUrl;
  }
}

// Mostrar letra
function showLyrics(lyrics) {
  const lyricsDiv = document.getElementById("lyricsContent");
  if (lyricsDiv) lyricsDiv.innerText = lyrics;
}

// Asignar puesto con desplazamiento
function assignRank(songId, newPuesto) {
  const maxRank = SONGS.length;
  if (newPuesto < 1 || newPuesto > maxRank) return false;

  const currentEntry = ranking.find(r => r.songId === songId);
  const oldPuesto = currentEntry.puesto;

  if (oldPuesto === newPuesto) return false;

  if (oldPuesto !== null) {
    currentEntry.puesto = null;
    sortRanking();
  }

  let conflicting = ranking.find(r => r.puesto === newPuesto);
  if (conflicting) {
    for (let r of ranking) {
      if (r.puesto !== null && r.puesto >= newPuesto) {
        r.puesto += 1;
      }
    }
  }

  currentEntry.puesto = newPuesto;
  sortRanking();
  saveRanking();
  renderAll();
  checkCompletion();
  return true;
}

// Interacción con usuario
function askRank(song) {
  const max = SONGS.length;
  let answer = prompt(`🎸 ${song.title}\n¿Qué puesto del 1 al ${max} le das?\n(1 = mejor | ${max} = peor)`, "");
  if (answer !== null) {
    let num = parseInt(answer);
    if (!isNaN(num) && num >= 1 && num <= max) {
      assignRank(song.id, num);
      alert(`✅ "${song.title}" ahora está en puesto ${num}`);
    } else {
      alert(`Número inválido (1-${max})`);
    }
  }
}

function rerankAndPlay(song) {
  playSong(song.appleMusicUrl);
  showLyrics(song.lyrics);
  askRank(song);
}

// Renderizar lista de canciones
function renderSongs() {
  const container = document.getElementById("songsList");
  if (!container) return;
  container.innerHTML = "";
  for (let song of SONGS) {
    const rankObj = ranking.find(r => r.songId === song.id);
    const currentRank = rankObj?.puesto ? rankObj.puesto : "—";
    const div = document.createElement("div");
    div.className = "song-card";
    div.innerHTML = `
      <div>
        <span class="song-title">🎵 ${song.title}</span>
        <span class="song-rank">Puesto: ${currentRank}</span>
      </div>
      <div class="song-buttons">
        <button class="btn-rank" data-id="${song.id}">Rankear</button>
        <button class="btn-rerank" data-id="${song.id}">🎧 Escuchar + Letra</button>
      </div>
    `;
    container.appendChild(div);
  }

  document.querySelectorAll(".btn-rank").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = btn.getAttribute("data-id");
      const song = SONGS.find(s => s.id === id);
      if (song) askRank(song);
    });
  });

  document.querySelectorAll(".btn-rerank").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = btn.getAttribute("data-id");
      const song = SONGS.find(s => s.id === id);
      if (song) rerankAndPlay(song);
    });
  });
}

// Ranking completo abajo
function renderFullRank() {
  const container = document.getElementById("fullRankDisplay");
  if (!container) return;
  const ranked = ranking.filter(r => r.puesto !== null).sort((a,b) => a.puesto - b.puesto);
  if (ranked.length === 0) {
    container.innerHTML = "<div class='rank-item'>✨ Sin canciones rankeadas aún</div>";
    return;
  }
  container.innerHTML = "";
  for (let entry of ranked) {
    const song = SONGS.find(s => s.id === entry.songId);
    if (song) {
      const div = document.createElement("div");
      div.className = "rank-item";
      div.innerText = `${entry.puesto}. ${song.title}`;
      container.appendChild(div);
    }
  }
  const unrankedCount = ranking.filter(r => r.puesto === null).length;
  if (unrankedCount > 0) {
    const msg = document.createElement("div");
    msg.className = "completion-message";
    msg.innerText = `⚠️ Faltan rankear: ${unrankedCount} canciones`;
    container.appendChild(msg);
  }
}

// Verificar si todas rankeadas y mostrar TOP5
function checkCompletion() {
  const allRanked = ranking.every(r => r.puesto !== null);
  const top5Div = document.getElementById("top5Reveal");
  if (allRanked) {
    const sorted = ranking.filter(r => r.puesto !== null).sort((a,b) => a.puesto - b.puesto);
    const top5 = sorted.slice(0,5);
    const top5List = document.getElementById("top5List");
    if (top5List) {
      top5List.innerHTML = "";
      for (let entry of top5) {
        const song = SONGS.find(s => s.id === entry.songId);
        if (song) {
          const li = document.createElement("li");
          li.innerText = `${entry.puesto}. ${song.title}`;
          top5List.appendChild(li);
        }
      }
    }
    top5Div.classList.add("show");
  } else {
    top5Div.classList.remove("show");
  }
}

function resetRanking() {
  if (confirm("⚠️ Esto borrará todo tu ranking. ¿Reiniciar?")) {
    ranking = SONGS.map(s => ({ songId: s.id, puesto: null }));
    sortRanking();
    saveRanking();
    renderAll();
    document.getElementById("top5Reveal").classList.remove("show");
    alert("Ranking reiniciado");
  }
}

function renderAll() {
  renderSongs();
  renderFullRank();
  checkCompletion();
}

function init() {
  loadRanking();
  renderAll();
  document.getElementById("resetRankingBtn")?.addEventListener("click", resetRanking);
  // Cargar primera canción por defecto
  if (SONGS.length) {
    playSong(SONGS[0].appleMusicUrl);
    showLyrics(SONGS[0].lyrics);
  }
}

init();