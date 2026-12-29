const el = id => document.getElementById(id);
const list=catalogue.filter(v=>available.includes(v[0])),marks=el('marks'),detail=el('detail'),picker=el('select');
const heart='<svg class="heart" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21S2 15 2 8.5a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3C22 15 12 21 12 21Z"/></svg>';
let filter='Alle', saved=new Set(),lastFocus;
try{saved=new Set(JSON.parse(localStorage.getItem('ff-v1')||'[]').filter(i=>available.includes(i)))}catch{}
const vol=i=>i>=101?'Sammelband':'Band '+String(i).padStart(2,'0');
const filters=['Alle',...['Winter','Frühling','Sommer','Herbst'].filter(k=>list.some(row=>row[3]===k)),...(available.includes(101)?['Sammelbände']:[])];
function draw(){
 const fav=filter==='Merkliste', items=list.filter(([i,,a,s])=>fav?saved.has(i):filter==='Alle'||s===filter||(filter==='Sammelbände'&&i>=101));
 marks.setAttribute('aria-pressed',fav);marks.innerHTML=heart+'Merkliste'+(saved.size?' ('+saved.size+')':'');
 el('chips').innerHTML=filters.map(k=>'<button aria-pressed="'+(k===filter)+'" onclick="choose(\''+k+'\')">'+k+'</button>').join('');
 el('shelftitle').textContent=fav?'Deine Merkliste':filter==='Alle'?'Alle 34 Bücher':filter==='Sammelbände'?filter:'Bücher im '+filter;
 el('empty').hidden=!!items.length;
 el('books').innerHTML=items.map(([i,t,a])=>'<article><button class="book" id="book'+i+'" onclick="show('+i+')"><span class="cover"><img loading="lazy" alt="" src="assets/'+i+'.webp"></span><span class="meta">'+(i>=101?'Gebundene Ausgabe':vol(i)+' · '+a)+'</span><h3>'+t+'</h3><span class="more">Blick ins Buch</span></button><button class="fave '+(saved.has(i)?'on':'')+'" id="heart'+i+'" aria-pressed="'+saved.has(i)+'" aria-label="'+t+' merken" onclick="toggle('+i+')">'+heart+'</button></article>').join('');
}
function choose(k){filter=k;draw();el('chips').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})}
function resetBooks(){filter='Alle';draw()}
function toggle(i){saved.has(i)?saved.delete(i):saved.add(i);try{localStorage.setItem('ff-v1',JSON.stringify([...saved]))}catch{}draw();(el('heart'+i)||marks).focus({preventScroll:true})}
marks.onclick=()=>{filter=filter==='Merkliste'?'Alle':'Merkliste';draw();el('buecher').scrollIntoView()}
function openPanel(content){detail.classList.remove('zoom');el('body').innerHTML=content;detail.setAttribute('aria-labelledby','panelTitle');detail.showModal();detail.scrollTop=0}
function show(i){
 const [,t,a,s,d]=list.find(v=>v[0]===i),asin=storeIDs[i>=101?['WI','FR','SO','HE'][i-101]:String(i).padStart(2,'0')];
 const buy=/^[A-Z0-9]{10}$/.test(asin)?'<a class="cta buy" target="_blank" rel="noopener noreferrer" href="https://www.amazon.de/dp/'+asin+'">Bei Amazon.de kaufen</a>':'<p class="muted">Vorschau · Noch nicht im Verkauf</p>';
 openPanel('<div class="modal"><div class="preview"><button aria-label="Bild vergrößern" id="enlarge"><img id="inside" class="inside" src="assets/'+i+'-blick.webp" alt="Malprobe aus '+t+'"></button><button id="flip">Umschlag zeigen</button></div><div><div class="kicker">'+vol(i)+' · '+(i>=101?s:a)+'</div><h2 id="panelTitle">'+t+'</h2><p>'+d+'</p><p class="muted">'+(i>=101?'Gebundene Ausgabe · '+[244,244,124,304][i-101]+' Seiten':'Taschenbuch · 32 Seiten')+'<br>Deutsch · 4–8 Jahre · Moutaz Baaj</p><div class="actions"><a href="assets/Malprobe-'+i+'.pdf" download>Malprobe als PDF</a></div>'+buy+'</div></div>');
 el('enlarge').onclick=()=>{let b=el('enlarge'),zoom=detail.classList.toggle('zoom');b.setAttribute('aria-label',zoom?'Bild verkleinern':'Bild vergrößern');detail.scrollTop=0};
 let onCover=false;el('flip').onclick=()=>{onCover=!onCover;el('inside').src='assets/'+i+(onCover?'':'-blick')+'.webp';el('inside').alt=(onCover?'Umschlag von ':'Malprobe aus ')+t;el('flip').textContent=onCover?'Malprobe zeigen':'Umschlag zeigen'};
}
function info(){openPanel('<div class="kicker">Von Moutaz Baaj</div><h2 id="panelTitle">Freddy Fuchs und seine Freunde</h2><p>Freddy ist neugierig. Berta Bär hat meistens Hunger. Motte Maus lässt sich selten beeindrucken, Eule Edda weiß auf alles eine Antwort und Igel Ignaz ist viel netter, als er zugeben mag.</p><p>Jede Geschichte steht für sich. In jedem der zwölf Ausmalbilder versteckt sich eine kleine Schnecke. Wer sie findet, malt den Stern oben rechts aus. Am Ende gibt es eine eigene Zeichenaufgabe und die Lösungen.</p><p>Die Bildrückseiten bleiben frei. Legt bei Filzstiften am besten ein weiteres Blatt unter das Bild.</p><a class="cta" href="#malen" onclick="detail.close()">Malvorlage auswählen</a>')}
function privacy(){openPanel('<h2 id="panelTitle">Über diese Vorschau</h2><p>Freddy Fuchs und seine Freunde · Moutaz Baaj, Berlin. Hier könnt ihr alle 34 Bücher entdecken und einzelne Ausmalbilder ausprobieren. Texte und Illustrationen wurden mit KI erstellt.</p><p>Die Merkliste speichert nur die ausgewählten Buchnummern in diesem Browser, sofern er dies erlaubt. Mit einem weiteren Klick auf das Herz kannst du einen Titel entfernen.</p><p>Die Malproben sind zum privaten Ausdrucken gedacht.</p><p>Diese Vorschau wird mit <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer"><u>GitHub Pages</u></a> bereitgestellt.</p>')}
detail.addEventListener('click',e=>{if(e.target===detail){const r=detail.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)detail.close()}})
picker.innerHTML=list.filter(([n])=>n<=30).map(([i,t])=>'<option value="'+i+'">'+t+'</option>').join('');
picker.onchange=()=>{el('sampleImg').src='assets/'+picker.value+'-blick.webp';el('sampleImg').alt='Malvorlage aus „'+picker.selectedOptions[0].text+'“';el('download').href='assets/Malprobe-'+picker.value+'.pdf'};
picker.value=2;picker.onchange();draw()
