// Product, capture, storefront and motion sequences share this catalogue.
const base='/levelup/assets/lab/';
export const url=relative=>base+relative;
export const models=[
 ['auren','AUREN','EAU DE PARFUM',69,'#f3bf77','#7e3a15'],
 ['phone','iPhone','17 PRO MAX',26,'#ffb588','#af3619'],
 ['lvx','LVX','HIGH TOP',-59,'#d7e1ea','#44526a']
].map(([profile,name,edition,angle,light,dark])=>({
 profile,name,edition,angle,light,dark,tilt:10,zoom:1,
 file:url('model/'+profile+(profile==='auren'?'-23':'-20')+'.glb'),
 views:Array.from({length:24},(_,i)=>url('model/'+profile+(profile==='auren'?'-23-':'-20-')+i+'.webp'))
}));
export const reels=[
 ['MudAfTyoa00','Turning a blank canvas into an experience'],
 ['3J3F4wgugrU','Render vs Wireframe I'],
 ['OlnWSW5gM5I','HyperKnife · CGI Breakdown'],
 ['pgcvEhK50Ic','Render vs Wireframe II'],
 ['_osCepDHbME','HyperKnife · Product visualization'],
 ['yQL4Z4m4g20','Render vs Wireframe III'],
 ['ILB4wyWAsaU','3D cinematic breakdown']
].map(([key,title])=>({key,title,cover:url('reels/'+key+'.webp')}));
export const scents=['amber','iris','berg'].map((name,i)=>({name:['Ambra','Iris','Bergamotto'][i],en:['Amber','Iris','Bergamot'][i],src:url('pack/'+name+'.webp')}));

// Shared by the turntable, mockups, editor and the packaging.
export const finishes=scents.map((s,i)=>({
 ...models[0], scent:i, label:s,
 light:['#ffd69b','#d8c5ff','#e9edac'][i], dark:['#793006','#492260','#42490f'][i],
 views:i?Array.from({length:24},(_,j)=>url('model/'+['auren','iris','berg'][i]+'-23-'+j+'.webp')):models[0].views
}))
export const menu=[
 ['brace','Brace','Ember',16,'Manzo, bacon croccante e patate fritte','Beef, crispy bacon and fries'],
 ['tartare','Tartare di manzo','Beef tartare',24,'Tuorlo, capperi e senape di Digione','Egg yolk, capers and Dijon mustard'],
 ['crocchette','Crocchette al tartufo','Truffle croquettes',10,'Patate, Parmigiano e tartufo nero','Potatoes, Parmesan and black truffle'],
 ['tiramisu','Tiramisù','Tiramisu',8.5,'Mascarpone, savoiardi, caffè e cacao','Mascarpone, ladyfingers, coffee and cocoa']
].map(([key,it,en,price,description,english])=>({key,it,en,price,description,english,photo:url('food/'+key+'-a.webp'),screen:url('food/'+key+'-preview.webp'),code:url('food/qr-'+key+'.svg'),link:'https://mementofood.vercel.app/#item/'+key}));
export const signature=url('food/signature.svg');
export const labAssets=[...models.flatMap(m=>[m.file,...m.views]),
 ...finishes.slice(1).flatMap(f=>f.views),...reels.map(r=>r.cover),...scents.map(s=>s.src),signature,
 ...menu.flatMap(d=>[d.photo,d.screen,d.code]),'/levelup/lab/credits.txt'];
