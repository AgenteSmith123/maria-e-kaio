export function countdownText(target, now = Date.now()) {
 const remaining = target - now;
 if (remaining <= -24 * 3600000) return 'Obrigado por celebrar conosco!';
 if (remaining <= 0) return 'Chegou o nosso grande dia!';
 const seconds = Math.ceil(remaining / 1000);
 return [
  [Math.floor(seconds / 86400), 'd'],
  [Math.floor(seconds / 3600) % 24, 'h'],
  [Math.floor(seconds / 60) % 60, 'min'],
  [seconds % 60, 's']
 ].map(([value, unit]) => `${value} ${unit}`).join(' · ');
}

const speaker = playing => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/>${playing?'<path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>':'<path d="m16 9 5 6m0-6-5 6"/>'}</svg>`;

export function setupAudio(settings) {
 if (!settings?.src) return;
 const audio = document.createElement('audio');
 audio.id = 'invitation-audio';
 audio.preload = 'none';
 audio.src = settings.src;
 audio.loop = Boolean(settings.loop);
 audio.volume = settings.volume ?? .35;

 const button = document.createElement('button');
 button.id = 'audio-toggle';
 button.type = 'button';
 const status = document.createElement('span');
 status.className = 'audio-status';
 status.setAttribute('role','status');
 const sync = () => {
  const playing = !audio.paused && !audio.ended && !audio.error;
  button.setAttribute('aria-pressed',String(playing));
  button.setAttribute('aria-label',playing?'Pausar trilha sonora':'Ativar trilha sonora');
  button.innerHTML = speaker(playing);
 };
 const failure = () => {
  audio.pause();
  sync();
  status.textContent = 'Não foi possível reproduzir a trilha.';
 };
 for (const event of ['playing','pause','ended']) audio.addEventListener(event,sync);
 audio.addEventListener('error',failure);
 button.addEventListener('click',async()=>{
  status.textContent = '';
  if (!audio.paused) {
   audio.pause();
   return;
  }
  try {
   if (audio.error) audio.load();
   await audio.play();
   sync();
  } catch {
   failure();
  }
 });
 sync();
 document.body.append(audio,button,status);
}
