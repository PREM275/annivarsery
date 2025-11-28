/* app.js
   Functionality: gallery upload, slideshow modal, shayari, heart rain, confetti, video, music, download HTML, reset.
*/
(function(){
  // state arrays
  const images = []; // {src, name}
  const shayaris = [];
  const videos = [];

  // elements
  const imageInput = document.getElementById('imageInput');
  const gallery = document.getElementById('gallery');
  const modal = document.getElementById('modal');
  const slideImg = document.getElementById('slideImg');
  const slideCaption = document.getElementById('slideCaption');
  const openSlideshowBtn = document.getElementById('openSlideshow');
  const closeModalBtn = document.getElementById('closeModal');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const addShayariBtn = document.getElementById('addShayariBtn');
  const shayariInput = document.getElementById('shayariInput');
  const shayariList = document.getElementById('shayariList');
  const startShayari = document.getElementById('startShayari');
  const addVideo = document.getElementById('addVideo');
  const videoUrl = document.getElementById('videoUrl');
  const videoPreview = document.getElementById('videoPreview');
  const confettiBtn = document.getElementById('confettiBtn');
  const rainToggle = document.getElementById('rainToggle');
  const musicUrl = document.getElementById('musicUrl');
  const playMusic = document.getElementById('playMusic');
  const downloadBtn = document.getElementById('downloadBtn');
  const resetAll = document.getElementById('resetAll');
  const clearShayari = document.getElementById('clearShayari');

  // slideshow state
  let currentIndex = 0;
  let playing = true;
  let slideTimer = null;
  const bgAudio = new Audio(); bgAudio.loop = true;

  // helper: create thumbnail element
  function createThumb(src,name,index){
    const d = document.createElement('div'); d.className='thumb';
    d.tabIndex=0;
    const img = document.createElement('img'); img.src = src; img.alt = name || 'photo';
    d.appendChild(img);
    d.addEventListener('click', ()=> openModalAt(index));
    d.addEventListener('keydown', (e)=> { if(e.key==='Enter') openModalAt(index); });
    return d;
  }

  imageInput.addEventListener('change', (e)=>{
    const files = Array.from(e.target.files || []);
    files.forEach(f=>{
      if(!f.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev)=>{ images.push({src:ev.target.result, name:f.name}); renderGallery(); }
      reader.readAsDataURL(f);
    });
    e.target.value='';
  });

  // drag/drop support
  document.querySelectorAll('.uploader').forEach(lbl=>{
    lbl.addEventListener('dragover',(ev)=>{ ev.preventDefault(); lbl.style.borderColor='rgba(200,60,110,0.4)'; });
    lbl.addEventListener('dragleave',()=>{ lbl.style.borderColor='rgba(200,120,150,0.18)'; });
    lbl.addEventListener('drop',(ev)=>{
      ev.preventDefault();
      lbl.style.borderColor='rgba(200,120,150,0.18)';
      const files = Array.from(ev.dataTransfer.files || []).filter(f=>f.type.startsWith('image/'));
      files.forEach(f=>{
        const reader = new FileReader();
        reader.onload = (ev2)=>{ images.push({src:ev2.target.result, name:f.name}); renderGallery(); }
        reader.readAsDataURL(f);
      });
    });
  });

  function renderGallery(){
    gallery.innerHTML='';
    images.forEach((it,i)=> gallery.appendChild(createThumb(it.src,it.name,i)));
  }

  function openModalAt(i){
    if(images.length===0) return alert('Add some photos first.');
    currentIndex = i;
    showSlide();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    startAuto();
  }

  function showSlide(){
    const it = images[currentIndex];
    slideImg.src = it.src;
    slideCaption.textContent = it.name || (currentIndex+1)+' / '+images.length;
  }

  function nextSlide(){ currentIndex = (currentIndex+1) % images.length; showSlide(); }
  function prevSlide(){ currentIndex = (currentIndex-1 + images.length) % images.length; showSlide(); }
  function startAuto(){ stopAuto(); playing = true; pauseBtn.textContent='⏸'; slideTimer = setInterval(nextSlide, 3500); }
  function stopAuto(){ playing = false; pauseBtn.textContent='▶'; if(slideTimer) clearInterval(slideTimer); slideTimer = null; }

  closeModalBtn.addEventListener('click', ()=> { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); stopAuto(); });
  nextBtn.addEventListener('click', nextSlide);
  prevBtn.addEventListener('click', prevSlide);
  pauseBtn.addEventListener('click', ()=> playing ? stopAuto() : startAuto());
  openSlideshowBtn.addEventListener('click', ()=> openModalAt(0));

  // shayari
  function renderShayari(){
    shayariList.innerHTML='';
    if(shayaris.length===0) shayariList.innerHTML = '<div class="muted">No lines yet — add one ❤</div>';
    shayaris.forEach((s, idx)=>{
      const div = document.createElement('div'); div.className='shayari-line'; div.textContent = s;
      div.title = "Click to remove"; div.addEventListener('click', ()=> { if(confirm('Remove this line?')){ shayaris.splice(idx,1); renderShayari(); }});
      shayariList.appendChild(div);
    });
  }

  addShayariBtn.addEventListener('click', ()=>{
    const v = shayariInput.value.trim(); if(!v) return;
    shayaris.push(v); shayariInput.value=''; renderShayari();
  });

  clearShayari.addEventListener('click', ()=> { if(confirm('Clear all shayari lines?')){ shayaris.length=0; renderShayari(); } });

  startShayari.addEventListener('click', ()=>{
    if(shayaris.length===0) return alert('Add at least one shayari line.');
    if(!modal.classList.contains('open')) modal.classList.add('open');
    stopAuto();
    slideImg.style.display='none';
    slideCaption.style.display='inline-block';
    slideCaption.style.fontSize='20px';
    slideCaption.style.padding='14px 18px';
    slideCaption.style.background='linear-gradient(90deg,#fff,#ffeef6)';
    let idx=0; slideCaption.textContent = shayaris[idx];
    let t = setInterval(()=>{ idx=(idx+1)%shayaris.length; slideCaption.textContent = shayaris[idx]; }, 3500);
    closeModalBtn.onclick = ()=>{ clearInterval(t); modal.classList.remove('open'); slideImg.style.display='block'; slideCaption.style.fontSize=''; slideCaption.style.padding=''; slideCaption.style.background=''; closeModalBtn.onclick = null; closeModalBtn.addEventListener('click', ()=> { modal.classList.remove('open'); }); };
  });

  // video adding
  addVideo.addEventListener('click', ()=>{
    const url = videoUrl.value.trim();
    if(!url) return alert('Paste a video url or mp4 link.');
    videoPreview.innerHTML = '';
    try {
      if(url.includes('youtube.com') || url.includes('youtu.be')){
        let vid = null;
        if(url.includes('youtu.be')) vid = url.split('/').pop();
        else { const p = new URL(url); vid = p.searchParams.get('v'); }
        if(vid){
          const iframe = document.createElement('iframe');
          iframe.width='100%'; iframe.height = 220;
          iframe.src = 'https://www.youtube.com/embed/'+vid+'?rel=0&autoplay=0';
          iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture';
          iframe.allowFullscreen = true;
          videoPreview.appendChild(iframe);
          videos.push({type:'youtube',src:url});
        } else alert('Could not parse youtube link, try MP4 or full youtube link.');
      } else {
        const v = document.createElement('video'); v.controls=true; v.src=url; v.style.maxWidth='100%'; v.height=220;
        videoPreview.appendChild(v); videos.push({type:'mp4',src:url});
      }
      videoUrl.value='';
    } catch(e){ alert('Invalid URL'); }
  });

  // confetti hearts
  confettiBtn.addEventListener('click', ()=> launchConfetti());

  // rain toggle handled in canvas
  let rainOn = true;
  rainToggle.addEventListener('click', ()=> { rainOn = !rainOn; window.HEARTS.enabled = rainOn; });

  // music
  playMusic.addEventListener('click', ()=>{
    const url = musicUrl.value.trim(); if(!url) return alert('Paste an mp3 URL to play in background.');
    bgAudio.src = url;
    bgAudio.play().catch(e=>{ alert('Could not play audio — maybe cross-origin or invalid URL. Use a direct MP3 URL.'); });
  });

  // download page html
  downloadBtn.addEventListener('click', ()=>{
    const htmlContent = '<!-- Downloaded copy of page -->\n' + document.documentElement.outerHTML;
    const blob = new Blob([htmlContent], {type:'text/html'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'anniversary-copy.html'; document.body.appendChild(a);
    a.click(); a.remove(); URL.revokeObjectURL(url);
  });

  resetAll.addEventListener('click', ()=>{
    if(!confirm('Reset page: remove all images, videos, shayari and stop music?')) return;
    images.length = 0; videos.length = 0; shayaris.length = 0; renderGallery(); renderShayari(); videoPreview.innerHTML=''; bgAudio.pause(); bgAudio.src='';
  });

  renderShayari();

  // confetti hearts
  function launchConfetti(){
    for(let i=0;i<24;i++){
      const el = document.createElement('div'); el.textContent='💖';
      el.style.position='fixed'; el.style.left = (50 + (Math.random()-0.5)*400)+'px';
      el.style.top = (40 + Math.random()*60)+'px'; el.style.fontSize = (14 + Math.random()*28)+'px';
      el.style.opacity = '0.95'; el.style.pointerEvents = 'none'; el.style.transform = `translateY(0) rotate(${Math.random()*60-30}deg)`; el.style.zIndex = 9999;
      document.body.appendChild(el);
      (function(a){ requestAnimationFrame(()=> { a.style.transition = 'transform 1400ms cubic-bezier(.2,.9,.2,1), opacity 1400ms'; a.style.transform = `translateY(${200 + Math.random()*320}px) rotate(${Math.random()*360}deg)`; a.style.opacity = '0'; }); setTimeout(()=> a.remove(), 1500); })(el);
    }
  }

  /* Heart rain canvas */
  (function(){
    const canvas = document.getElementById('hearts');
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const particles = [];
    const shapes = ['♥','💖','💗','💕','❣️'];
    function rand(min,max){ return min + Math.random()*(max-min); }
    function Heart(){ this.x = rand(0,W); this.y = rand(-H,0); this.vy = rand(0.6,2.4); this.vx = rand(-0.6,0.6); this.size = rand(12,28); this.char = shapes[Math.floor(Math.random()*shapes.length)]; this.opacity = rand(0.6,1); this.spin = rand(-0.03,0.03); this.angle = rand(0,Math.PI*2); }
    Heart.prototype.update = function(){ this.y += this.vy; this.x += this.vx; this.angle += this.spin; if(this.y > H + 40){ this.y = -20; this.x = rand(0,W); } }
    Heart.prototype.draw = function(){ ctx.save(); ctx.globalAlpha = this.opacity; ctx.font = this.size + 'px serif'; ctx.translate(this.x,this.y); ctx.rotate(this.angle); ctx.fillText(this.char, -this.size/2, 0); ctx.restore(); }

    for(let i=0;i<70;i++) particles.push(new Heart());
    let raf; const state = {enabled:true}; window.HEARTS = state;

    function loop(){ ctx.clearRect(0,0,W,H); if(state.enabled){ for(let p of particles){ p.update(); p.draw(); } } raf = requestAnimationFrame(loop); }
    loop();
    window.addEventListener('resize', ()=>{ W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; });
  })();

  window.myAnnivSite = { images, shayaris, videos };
})();
