// Change the model, projected views, editor footage and shot boundaries together.
const base='/levelup/assets/lab/';
export const url=relative=>base+relative;
export const model={
  name:'R8',edition:'LMS ULTRA',profile:'r8',file:url('model/r8.glb'),
  angle:-52, tilt:12, zoom:1.05,
  views:Array.from({length:24},(_,i)=>url('model/view-'+i+'.webp')),
  film:url('films/r8.mp4'),portrait:url('films/r8-story.mp4'),poster:url('films/r8.webp'),
  cuts:[
    ['Tre quarti','Front view',0,2],
    ['Dettaglio posteriore','Rear detail',2,4],
    ['Profilo al neon','Neon profile',4,6],
    ['Vista dall’alto','Overhead',6,8],
    ['Profilo in movimento','Tracking shot',8,10]
  ].map(([it,en,start,end],id)=>({it,en,id,start,end,cover:url('films/cut'+id+'.webp')}))
};
export const reels=[
 ['luce','Studio luce','Lighting study','Breakdown','Breakdown',16],
 ['studio','Memento','Memento','Showreel','Showreel',24.5],
 ['food','Memento Food','Memento Food','Spot','Ad',25]
].map(([key,it,en,tag,tagEn,length])=>({key,it,en,tag,tagEn,length,src:url('films/'+key+'.mp4'),cover:url('films/'+key+'.webp')}));
export const scents=['amber','iris','berg'].map((name,i)=>({name:['Ambra','Iris','Bergamotto'][i],en:['Amber','Iris','Bergamot'][i],src:url('pack/'+name+'.webp')}));
export const bottle=url('pack/flacon.webp');
export const menu=[
 ['brace','Brace','Ember',16,'Manzo, bacon croccante e patate fritte','Beef, crispy bacon and fries'],
 ['tartare','Tartare di manzo','Beef tartare',24,'Tuorlo, capperi e senape di Digione','Egg yolk, capers and Dijon mustard'],
 ['crocchette','Crocchette al tartufo','Truffle croquettes',10,'Patate, Parmigiano e tartufo nero','Potatoes, Parmesan and black truffle'],
 ['tiramisu','Tiramisù','Tiramisu',8.5,'Mascarpone, savoiardi, caffè e cacao','Mascarpone, ladyfingers, coffee and cocoa']
].map(([key,it,en,price,description,english])=>({key,it,en,price,description,english,photo:url('food/'+key+'-a.webp'),reveal:url('food/'+key+'-b.webp')}));
export const signature=url('food/signature.svg'),qr=url('food/menu.svg');
export const labAssets=[model.file,...model.views,model.film,model.portrait,model.poster,...model.cuts.map(c=>c.cover),
 ...reels.flatMap(r=>[r.src,r.cover]),...scents.map(s=>s.src),bottle,signature,qr,
 ...menu.flatMap(d=>[d.photo,d.reveal]),'/levelup/lab/credits.txt'];
