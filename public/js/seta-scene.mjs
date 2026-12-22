// SETA VIII · Memento Design Studio. Inter Display.
// No external textures. Both optical passes sample the actual scene behind them.
import {apertures,labels,slugs,corner} from './seta-forms.mjs';
const surface=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,round(w));c.height=max(1,round(h));return c};
function pageNumber(value){
 const n=typeof value==='number'?value:slugs.indexOf(value);
 if(!Number.isInteger(n)||n<0||n>=slugs.length)throw new RangeError('Section must be an index from 0 to 4 or its slug.');
 return n
}
const language=value=>/^en(?:-|$)/i.test(value||'')?1:0;

const TAU=Math.PI*2, PI=Math.PI, {sin,cos,abs,min,max,sqrt,floor,ceil,round,pow,exp}=Math;
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=x=>(x=clamp(x),x*x*(3-2*x)),step=(a,b,x)=>smooth((x-a)/(b-a));
// Integral of a smooth velocity ramp. Zero velocity and acceleration at
// rest, without a speed surge at mid-travel.
function ease(x){
 const r=.33,t=clamp(x),u=min(t,1-t)/r;
 const s=u<1?r*u*u*u*(1-.5*u):min(t,1-t)-.5*r;
 return t<.5?s/(1-r):1-s/(1-r)
}
const fract=x=>x-floor(x), cycle=i=>(i%5+5)%5;
const seeded=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};

function between(a,b,f){
 a=cycle(a);b=cycle(b);
 return {a,b,f,u:mix(f,smooth(f),.12),shape:step(.025,.975,f),travel:sin(f*PI)**2}
}
export function phase(p){return between(floor(p),floor(p)+1,fract(p))}
function distanceGrid(rings,n,span){
 const scale=span*2/(n-1);
 const grid=new Float32Array(n*n);
  const edges=[];
  for(const ring of rings){
   for(let j=0;j<ring.length;j++){
    const [x,y]=ring[j],[x1,y1]=ring[(j+1)%ring.length],dx=x1-x,dy=y1-y;
    edges.push(x,y,dx,dy,1/(dx*dx+dy*dy),y1,dy?dx/dy:0)
   }
  }
  // The inside test only changes at crossings along a scanline.
  const es=new Float64Array(edges),len=es.length,cut=new Float64Array(len/7);
  for(let row=0;row<n;row++){
   const y=row*scale-span;
   let m=0;
   for(let k=0;k<len;k+=7){
    if((es[k+1]>y)!==(es[k+5]>y))cut[m++]=es[k]+(y-es[k+1])*es[k+6]
   }
   cut.subarray(0,m).sort();
   let index=0,sign=1;
   for(let col=0;col<n;col++){
    const x=col*scale-span;
    while(index<m&&cut[index]<=x){sign=-sign;index++}
    grid[row*n+col]=sign
   }
  }
  // An edge farther than the closest plus the tile diameter cannot win
  // anywhere in the tile. The resulting signed distances stay exact.
  const tile=18,offset=.5*(tile-1),diameter=scale*tile*Math.SQRT2;
  const ds=new Float64Array(len),short=new Float64Array(len);
  for(let j=0;j<n;j+=tile)for(let l=0;l<n;l+=tile){
   const cx=(l+offset)*scale-span,cy=(j+offset)*scale-span;
   let nearest=30,ns=0;
   for(let k=0;k<len;k+=7){
    const u=cx-es[k],v=cy-es[k+1],dx=es[k+2],dy=es[k+3];
    const t=min(1,max(0,(u*dx+v*dy)*es[k+4])),p=u-dx*t,q=v-dy*t;
    ds[k]=p*p+q*q;nearest=min(nearest,ds[k])
   }
   const limit=(sqrt(nearest)+diameter)**2;
   for(let k=0;k<len;k+=7)if(ds[k]<=limit){
    for(let b=0;b<5;b++)short[ns++]=es[k+b]
   }
   const hi=min(n,j+tile),right=min(n,l+tile);
   for(let row=j;row<hi;row++){
    const y=row*scale-span;
    for(let col=l;col<right;col++){
     const x=col*scale-span;
     let d=30;
     for(let k=0;k<ns;k+=5){
      const u=x-short[k],v=y-short[k+1],dx=short[k+2],dy=short[k+3];
      const t=min(1,max(0,(u*dx+v*dy)*short[k+4])),p=u-dx*t,q=v-dy*t;
      d=min(d,p*p+q*q)
     }
     grid[row*n+col]*=sqrt(d)
    }
   }
  }
 return grid
}

// Inter Display 620. Closed faces, cap height 1490, centred on the horizontal axis.
const glyphs={"A":[1404,[294,745,413,396,987,396,1103,745,1404,745,875,-745,530,-745,0,745],[847,-26,913,172,489,172,557,-26,578,-91,657,-345,703,-499,733,-396,764,-296]],"C":[1348,[658,768,703,769,745,768,786,765,826,760,865,752,903,743,940,732,975,718,1010,703,1043,686,1075,667,1105,646,1134,624,1162,599,1187,573,1212,546,1234,517,1255,487,1274,454,1292,421,1307,386,1321,350,1332,312,1341,273,1348,233,1071,233,1062,267,1052,299,1039,329,1024,357,1006,383,987,407,966,429,944,449,919,467,893,482,866,495,836,506,806,514,774,520,741,524,706,525,668,524,632,520,597,513,564,504,533,492,503,477,474,460,448,440,423,419,400,395,379,368,360,340,342,310,326,277,313,242,301,206,292,169,284,129,279,88,276,45,275,1,276,-44,279,-87,285,-128,292,-167,302,-205,313,-242,327,-276,343,-309,360,-340,380,-368,401,-394,424,-418,448,-440,475,-460,503,-477,533,-492,564,-504,597,-513,632,-520,668,-524,706,-525,741,-524,774,-520,806,-514,837,-506,866,-495,894,-482,920,-466,944,-448,967,-429,988,-407,1007,-382,1024,-356,1039,-328,1052,-297,1062,-265,1071,-231,1348,-231,1341,-271,1331,-310,1320,-348,1307,-384,1291,-419,1274,-453,1255,-485,1234,-516,1212,-545,1187,-572,1162,-598,1134,-622,1105,-645,1075,-666,1043,-685,1010,-702,975,-717,940,-731,903,-743,865,-752,826,-760,786,-765,745,-768,703,-769,658,-768,614,-764,571,-758,530,-750,489,-740,450,-727,412,-712,375,-694,339,-674,305,-653,272,-629,241,-603,211,-575,184,-545,158,-514,133,-480,111,-444,90,-407,71,-368,54,-327,40,-285,28,-241,18,-196,10,-149,4,-100,1,-50,0,1,1,52,4,102,10,150,18,196,28,241,40,285,55,327,72,368,90,407,111,444,134,480,158,514,184,545,212,575,241,603,272,629,305,653,340,674,375,694,412,712,450,727,490,740,530,750,572,758,614,764]],"D":[1238,[0,745,508,745,558,744,607,741,653,735,699,727,742,717,784,705,824,690,863,673,900,654,935,633,969,610,1000,585,1030,558,1058,529,1084,499,1108,466,1130,432,1150,396,1169,358,1185,319,1199,278,1211,235,1221,191,1228,145,1234,98,1237,49,1238,-1,1237,-51,1234,-100,1228,-147,1221,-193,1211,-237,1199,-280,1185,-321,1169,-360,1150,-398,1130,-434,1108,-468,1084,-501,1058,-531,1030,-560,1001,-586,970,-611,936,-634,902,-655,865,-674,827,-691,787,-705,746,-717,703,-727,659,-735,614,-741,567,-744,518,-745,0,-745],[493,512,274,512,274,-512,501,-512,539,-511,575,-508,610,-504,643,-497,674,-489,704,-479,732,-466,759,-452,787,-434,814,-414,838,-391,860,-367,879,-339,897,-310,912,-278,926,-245,937,-209,947,-171,954,-132,959,-90,962,-47,963,-1,962,45,959,88,954,130,946,170,937,207,926,243,912,277,896,309,879,338,859,365,836,390,812,413,786,434,757,452,730,466,702,478,671,489,639,497,605,504,570,508,532,511]],"E":[1042,[0,-745,0,745,1042,745,1042,509,274,509,274,105,985,105,985,-126,274,-126,274,-509,1042,-509,1042,-745]],"F":[1009,[0,-745,0,745,274,745,274,120,957,120,957,-110,274,-110,274,-509,1009,-509,1009,-745]],"I":[274,[274,745,274,-745,0,-745,0,745]],"L":[961,[0,-745,0,745,961,745,961,509,274,509,274,-745]],"O":[1391,[652,768,696,769,740,768,783,764,825,758,865,750,905,740,944,727,981,712,1018,694,1053,674,1087,652,1119,628,1150,602,1179,574,1207,545,1233,513,1257,479,1280,444,1300,406,1319,367,1336,327,1351,285,1363,241,1373,196,1381,150,1387,102,1390,52,1391,1,1390,-50,1387,-100,1381,-149,1373,-196,1363,-241,1351,-285,1336,-327,1319,-367,1300,-406,1280,-444,1257,-479,1233,-513,1207,-545,1179,-574,1150,-602,1119,-628,1087,-652,1053,-674,1018,-694,981,-712,944,-727,905,-740,865,-750,825,-758,783,-764,740,-768,696,-769,652,-768,609,-764,567,-758,527,-750,487,-740,448,-727,411,-712,374,-694,338,-674,304,-652,272,-628,241,-602,212,-574,184,-545,158,-513,134,-479,111,-444,90,-406,72,-367,55,-327,40,-285,28,-241,18,-196,10,-149,4,-100,1,-50,0,1,1,52,4,102,10,150,18,196,28,241,40,285,55,327,72,367,90,406,111,444,134,479,158,513,184,545,212,574,241,602,272,628,304,652,338,674,374,694,411,712,448,727,487,740,527,750,567,758,609,764],[730,524,696,525,662,524,629,520,598,514,567,505,537,494,508,480,480,464,454,445,429,425,406,401,385,376,365,348,347,318,330,286,315,251,303,214,293,176,285,135,279,92,276,48,275,1,276,-46,279,-91,285,-134,293,-175,303,-213,315,-250,330,-285,347,-318,365,-348,385,-376,406,-401,429,-424,454,-445,480,-464,508,-480,537,-494,567,-505,598,-514,629,-520,662,-524,696,-525,730,-524,763,-520,794,-514,825,-505,855,-494,884,-480,912,-464,938,-445,963,-424,986,-401,1007,-376,1027,-348,1045,-318,1062,-285,1076,-250,1088,-213,1098,-175,1106,-134,1112,-91,1115,-46,1116,1,1115,48,1112,92,1106,135,1098,176,1088,214,1076,251,1062,286,1045,318,1027,348,1007,376,986,401,963,425,938,445,912,464,884,480,855,494,825,505,794,514,763,520]],"P":[1108,[0,-745,0,745,274,745,274,213,568,213,614,212,659,208,701,202,742,194,782,183,819,170,854,154,888,137,919,117,948,95,975,72,1000,46,1022,18,1042,-12,1060,-43,1074,-76,1086,-111,1096,-147,1103,-185,1107,-225,1108,-266,1107,-307,1103,-347,1096,-385,1087,-421,1075,-456,1060,-489,1043,-520,1023,-550,1001,-578,977,-604,951,-627,922,-649,891,-669,858,-686,823,-702,786,-715,747,-726,706,-734,664,-740,619,-744,573,-745],[557,-19,274,-19,274,-513,557,-513,591,-512,623,-508,654,-502,682,-494,708,-483,732,-470,754,-455,773,-438,791,-419,806,-398,816,-379,825,-359,831,-338,836,-315,839,-291,840,-266,839,-241,836,-218,831,-195,825,-174,816,-154,806,-134,791,-113,773,-94,754,-77,732,-62,708,-49,682,-38,654,-30,623,-24,591,-20]],"R":[1149,[574,207,850,745,1149,745,840,157,858,150,892,132,924,113,954,91,982,68,1007,42,1030,15,1051,-14,1067,-42,1081,-70,1093,-100,1103,-131,1110,-163,1116,-196,1119,-230,1120,-266,1119,-307,1115,-347,1108,-385,1099,-421,1087,-456,1072,-489,1055,-520,1035,-550,1013,-578,989,-604,963,-627,934,-649,903,-669,870,-686,834,-702,797,-715,758,-726,718,-734,675,-740,631,-744,585,-745,0,-745,0,745,274,745,274,207],[604,-18,570,-17,274,-17,274,-515,569,-515,598,-514,625,-512,651,-507,675,-501,698,-493,720,-484,744,-471,766,-455,785,-438,802,-419,817,-398,827,-379,836,-359,842,-338,847,-315,850,-291,851,-266,850,-236,846,-208,839,-182,829,-157,817,-134,802,-113,785,-93,766,-76,744,-61,720,-48,694,-37,666,-28,636,-22]],"S":[1171,[548,768,593,769,643,768,691,764,737,759,781,751,823,741,863,728,900,714,936,697,970,678,1001,657,1029,635,1055,610,1079,584,1100,556,1117,529,1131,502,1143,473,1153,444,1161,413,1167,381,1170,347,1171,313,1170,280,1167,249,1161,220,1154,191,1144,164,1132,138,1118,114,1102,90,1083,68,1062,47,1039,27,1013,8,985,-9,955,-26,922,-42,887,-56,849,-70,809,-82,766,-94,721,-105,571,-139,534,-148,500,-157,469,-167,441,-178,416,-188,394,-200,374,-212,357,-224,342,-238,330,-252,320,-266,313,-282,307,-299,304,-318,303,-337,304,-360,309,-382,316,-403,326,-423,338,-442,354,-460,371,-476,391,-490,413,-502,437,-514,463,-523,490,-530,519,-535,549,-538,581,-539,612,-538,642,-535,670,-530,697,-523,722,-513,745,-502,767,-489,788,-474,807,-456,823,-438,837,-417,849,-395,859,-372,867,-347,872,-320,875,-292,1133,-292,1131,-333,1125,-373,1118,-411,1108,-448,1095,-483,1079,-516,1061,-547,1040,-577,1018,-604,993,-630,966,-653,936,-675,905,-694,871,-712,835,-727,798,-740,758,-750,717,-758,673,-764,628,-768,581,-769,535,-768,490,-764,447,-759,406,-751,366,-740,328,-728,292,-713,257,-696,225,-677,195,-657,167,-635,142,-611,119,-585,98,-557,80,-528,65,-497,52,-465,43,-432,36,-397,31,-361,30,-323,31,-289,35,-256,42,-225,51,-195,63,-166,77,-139,94,-113,114,-88,136,-65,161,-43,189,-23,220,-3,253,15,290,31,329,47,372,61,417,74,465,86,625,122,663,131,697,141,729,151,758,161,784,172,806,184,827,197,844,210,859,224,872,240,881,255,889,272,895,291,898,310,899,330,898,351,895,371,890,390,882,408,873,425,861,441,845,459,826,475,805,490,781,503,755,514,727,523,697,531,665,536,631,539,595,540,562,539,531,536,501,532,473,525,446,517,420,506,397,494,375,481,356,466,338,448,322,430,308,410,295,388,285,365,278,340,272,314,268,287,267,259,0,259,1,298,4,336,10,372,18,407,28,440,40,472,54,503,71,532,90,560,110,586,133,611,158,634,184,655,212,674,243,692,275,708,309,722,345,735,382,745,421,754,462,760,504,765]],"T":[1195,[0,-745,0,-509,461,-509,461,745,735,745,735,-509,1195,-509,1195,-745]],"U":[1209,[560,768,605,769,650,768,694,765,736,759,776,752,815,742,853,730,889,717,924,700,957,683,988,663,1017,642,1045,619,1070,594,1093,568,1115,540,1134,510,1152,479,1167,447,1180,413,1190,379,1199,343,1204,306,1208,268,1209,229,1209,-745,941,-745,941,208,940,238,936,268,931,296,923,323,912,349,900,374,885,397,868,418,850,438,829,456,807,473,783,488,757,500,730,511,701,519,671,524,639,528,605,529,571,528,539,524,509,519,480,511,452,500,426,488,402,473,380,456,360,438,341,418,325,397,310,374,297,349,287,323,279,296,274,268,270,238,269,208,269,-745,0,-745,0,229,1,268,5,306,11,343,19,379,29,413,42,446,57,479,75,510,95,539,116,567,140,593,165,618,193,641,222,662,253,682,286,700,321,716,357,730,395,742,434,752,474,759,516,765]],"V":[1392,[0,-745,530,745,872,745,1392,-745,1100,-745,845,26,781,235,704,497,607,179,559,26,296,-745]],"Z":[1178,[0,530,0,745,1178,745,1178,509,334,509,375,461,434,390,493,319,1171,-530,1171,-745,25,-745,25,-509,842,-509,804,-466,747,-399,691,-331]]};


const space={ST:61,TU:94,UD:105,DI:98,IO:84,SE:74,ER:104,RV:24,VI:79,IZ:91,ZI:94,PO:61,OR:75,RT:24,TF:81,FO:29,OL:86,LI:87,LE:86,EV:55,VE:56,EL:104,LU:17,UP:111,TA:-181,AR:33,IC:76,CE:67,ES:63};
const alphabet=Object.keys(glyphs);
const runs=new Map();
function typeset(word){
 if(runs.has(word))return runs.get(word);
 let width=0;
 const letters=[...word].map((c,i)=>{
   const w=glyphs[c][0]/745;
   if(i)width+=((space[word[i-1]+c]??74)+45)/745;
   const x=width+w*.5;width+=w;
   return {id:5+alphabet.indexOf(c),x,w,c}
 });
 const row={letters,width};
 runs.set(word,row);return row
}
const layerRings=index=>index<5?apertures[index]:glyphs[alphabet[index-5]].slice(1).map(pts=>{
 const half=glyphs[alphabet[index-5]][0]/2;
 return Array.from({length:pts.length/2},(_,i)=>[(pts[2*i]-half)/745,-pts[2*i+1]/745])
});

// Cap indices are computed on the inset Inter curves.
const capIndex={"A":[7,10,11,11,12,13,14,15,16,16,8,9,10,7,0,2,3,4,6,7,11,11,13,14,14,16,9,10,0,1,2,4,5,6,11,14,9,10,1,5,6,14,9,1,2,2,5,14,14,9,2],"C":[176,177,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,10,11,12,12,13,14,14,15,16,16,17,18,18,19,20,20,21,22,22,23,24,24,25,26,99,100,101,101,102,103,103,104,105,105,106,107,107,108,109,109,110,111,111,112,113,113,114,115,115,116,117,117,118,119,119,120,121,121,122,123,123,124,125,125,126,127,127,128,129,129,130,131,131,132,133,133,134,135,135,136,137,137,138,139,139,140,141,141,142,143,143,144,145,145,146,147,147,148,149,149,150,151,151,152,153,153,154,155,155,156,157,157,158,159,159,160,161,161,162,163,163,164,165,165,166,167,167,168,169,169,170,171,171,172,173,173,174,175,175,176,0,0,2,4,4,6,8,8,10,12,12,14,16,16,18,20,20,22,24,24,26,27,98,99,101,101,103,105,105,107,109,109,111,113,113,115,117,117,119,121,121,123,125,125,127,129,129,131,133,133,135,137,137,139,141,141,143,145,145,147,149,149,151,153,153,155,157,157,159,161,161,163,165,165,167,169,169,171,173,173,175,0,0,4,8,8,12,16,16,20,24,24,27,28,97,98,101,101,105,109,109,113,117,117,121,125,125,129,133,133,137,141,141,145,149,149,153,157,157,161,165,165,169,173,173,0,8,8,16,24,24,28,29,96,97,101,101,109,117,117,125,133,133,141,149,149,157,165,165,173,8,8,24,29,95,96,101,8,29,30,94,95,101,8,30,31,93,94,101,8,31,32,92,93,101,8,32,33,91,92,101,8,33,34,90,91,101,8,34,35,90,101,117,8,35,36,89,90,117,8,36,37,88,89,117,8,37,38,87,88,117,8,38,39,86,87,117,8,39,40,85,86,117,8,40,41,84,85,117,8,41,42,83,84,117,165,8,42,82,83,117,165,42,43,81,82,117,165,43,44,80,81,117,165,44,45,80,117,133,165,45,46,79,80,133,165,46,47,78,79,133,165,47,48,77,78,133,165,48,49,76,77,133,165,49,50,75,76,133,165,50,51,74,75,133,165,51,52,73,74,133,165,52,53,72,73,133,165,53,54,71,72,133,149,165,54,70,71,133,149,54,55,69,70,133,149,55,56,68,69,133,149,56,57,67,68,133,149,57,58,67,133,149,149,58,59,66,67,149,149,59,60,65,66,149,149,60,61,64,65,149,149,61,62,63,64,149,149,62,63],"D":[0,58,59,57,58,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,10,11,12,12,13,14,14,15,16,16,17,18,18,19,20,20,21,22,22,23,24,24,25,26,26,27,28,28,29,30,30,31,32,32,33,34,34,35,36,36,37,38,38,39,40,40,41,42,42,43,44,44,45,46,46,47,48,48,49,50,50,51,52,52,53,54,54,55,56,56,0,59,103,57,0,0,2,4,4,6,8,8,10,12,12,14,16,16,18,20,20,22,24,24,26,28,28,30,32,32,34,36,36,38,40,40,42,44,44,46,48,48,50,52,52,54,56,56,59,60,102,103,0,0,4,8,8,12,16,16,20,24,24,28,32,32,36,40,40,44,48,48,52,56,56,60,61,101,102,0,0,8,16,16,24,32,32,40,48,48,56,61,100,101,0,48,61,62,99,100,0,48,62,63,99,0,16,48,63,64,98,99,16,48,64,65,97,98,16,48,65,66,96,97,16,48,66,67,95,96,16,48,67,68,94,95,16,32,48,68,93,94,16,32,68,69,92,93,16,32,69,70,91,92,16,32,70,71,90,91,16,32,71,72,89,90,16,32,72,73,88,89,16,32,73,74,87,88,16,32,74,75,86,87,16,32,75,76,85,86,16,32,76,77,84,85,16,32,77,78,83,84,16,32,78,79,82,83,16,16,32,79,81,82,16,16,79,80,80,81,16],"E":[10,11,0,1,2,3,5,6,7,9,10,0,1,3,4,5,7,8,8,9,0,0,1,4,5,8,0,0,4,5],"F":[8,9,0,0,1,2,3,4,5,7,8,0,0,2,3,3,5,6,6,7,0,0,3,6],"I":[2,3,0,0,1,2],"L":[4,5,0,1,2,3,4,0,1,1,3,4],"O":[82,130,131,129,130,82,82,83,84,84,85,86,86,87,88,88,89,90,90,91,92,92,93,94,94,95,96,96,97,98,98,99,100,100,101,102,102,103,104,104,105,106,106,107,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,10,11,12,12,13,14,14,15,16,16,17,18,18,19,20,20,21,22,22,23,24,24,25,26,26,27,28,28,29,30,30,31,32,32,33,34,34,35,36,36,37,38,38,39,40,40,41,42,42,43,44,44,45,46,46,47,48,48,49,50,50,51,52,52,53,54,54,55,56,56,57,58,58,59,60,60,61,62,62,63,64,64,65,66,66,67,68,68,69,70,70,71,72,72,73,74,74,75,76,76,77,78,78,79,80,80,81,82,82,131,132,128,129,82,82,84,86,86,88,90,90,92,94,94,96,98,98,100,102,102,104,106,106,0,2,2,4,6,6,8,10,10,12,14,14,16,18,18,20,22,22,24,26,26,28,30,30,32,34,34,36,38,38,40,42,42,44,46,46,48,50,50,52,54,54,56,58,58,60,62,62,64,66,66,68,70,70,72,74,74,76,78,78,80,82,82,132,133,127,128,82,82,86,90,90,94,98,98,102,106,106,2,6,6,10,14,14,18,22,22,26,30,30,34,38,38,42,46,46,50,54,54,58,62,62,66,70,70,74,78,78,82,133,126,127,82,82,90,98,98,106,6,6,14,22,22,30,38,38,46,54,54,62,70,70,78,133,125,126,82,70,133,134,124,125,82,70,134,135,123,124,82,70,135,136,122,123,82,70,136,137,121,122,82,70,137,138,120,121,82,70,138,139,119,120,82,70,139,140,119,82,98,70,140,141,118,119,98,70,141,142,117,118,98,54,70,142,116,117,98,54,142,143,115,116,98,54,143,144,114,115,98,54,144,145,113,114,98,54,145,146,112,113,98,54,146,147,111,112,98,54,147,148,110,111,98,54,148,149,109,110,98,54,149,150,108,109,98,54,150,151,191,108,98,54,151,152,191,98,6,54,152,153,190,191,6,54,153,154,189,190,6,38,54,154,188,189,6,38,154,155,187,188,6,38,155,156,186,187,6,38,156,157,185,186,6,38,157,158,184,185,6,38,158,159,183,184,6,38,159,160,182,183,6,38,160,161,181,182,6,38,161,162,180,181,6,38,162,163,179,180,6,38,163,164,179,6,22,38,164,165,178,179,22,22,38,165,177,178,22,22,165,166,176,177,22,22,166,167,175,176,22,22,167,168,174,175,22,22,168,169,173,174,22,22,169,170,172,173,22,22,170,171,171,172,22],"P":[1,48,49,1,2,3,3,4,5,5,6,7,7,8,9,9,10,11,11,12,13,13,14,15,15,16,17,17,18,19,19,20,21,21,22,23,23,24,25,25,26,27,27,28,29,29,30,31,31,32,33,33,34,35,35,36,37,37,38,39,39,40,41,41,42,43,43,44,45,45,46,0,0,1,49,48,1,3,3,5,7,7,9,11,11,13,15,15,17,19,19,21,23,23,25,27,27,29,31,31,33,35,35,37,39,39,41,43,43,45,0,0,49,50,47,48,3,3,7,11,11,15,19,19,23,27,27,31,35,35,39,43,43,0,50,81,47,3,3,11,19,19,27,35,35,43,50,80,81,3,35,50,51,79,80,3,35,51,52,78,79,3,35,52,53,77,78,3,35,53,54,77,3,19,35,54,55,76,77,19,35,55,56,75,76,19,35,56,57,74,75,19,35,57,58,73,74,19,35,58,59,72,73,19,35,59,60,71,72,19,19,35,60,70,71,19,19,60,61,69,70,19,19,61,62,68,69,19,19,62,63,67,68,19,19,63,64,66,67,19,19,64,65,65,66,19],"R":[42,47,48,42,43,44,0,1,2,3,4,5,5,6,7,7,8,9,9,10,11,11,12,13,13,14,15,15,16,17,17,18,19,19,20,21,21,22,23,23,24,25,25,26,27,27,28,29,29,30,31,31,32,33,33,34,35,35,36,37,37,38,39,39,40,41,41,42,48,47,42,44,0,2,3,3,5,7,7,9,11,11,13,15,15,17,19,19,21,23,23,25,27,27,29,31,31,33,35,35,37,39,39,41,48,46,47,44,44,0,3,3,7,11,11,15,19,19,23,27,27,31,35,35,39,48,45,46,44,44,3,11,11,19,27,27,35,48,79,45,44,27,48,49,78,79,44,27,49,50,77,78,44,27,50,51,76,77,44,27,51,52,76,44,11,27,52,53,75,76,11,27,53,54,74,75,11,27,54,55,73,74,11,27,55,56,72,73,11,27,56,57,71,72,11,27,57,58,70,71,11,27,58,59,69,70,11,27,59,60,68,69,11,11,27,60,67,68,11,11,60,61,66,67,11,11,61,62,65,66,11,11,62,63,64,65,11,11,63,64],"S":[223,224,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,10,11,12,12,13,14,14,15,16,16,17,18,18,19,20,20,21,22,22,23,24,24,25,26,26,27,28,28,29,30,30,31,32,32,33,34,34,35,36,36,37,38,38,39,40,40,41,42,42,43,44,89,90,91,91,92,93,93,94,95,95,96,97,97,98,99,99,100,101,101,102,103,103,104,105,105,106,107,107,108,109,109,110,111,111,112,113,113,114,115,115,116,117,117,118,119,119,120,121,121,122,123,123,124,125,125,126,127,127,128,129,129,130,131,131,132,133,133,134,135,135,136,137,137,138,139,139,140,141,141,142,143,143,144,145,145,146,147,147,148,149,149,150,151,200,201,202,202,203,204,204,205,206,206,207,208,208,209,210,210,211,212,212,213,214,214,215,216,216,217,218,218,219,220,220,221,222,222,223,0,0,2,4,4,6,8,8,10,12,12,14,16,16,18,20,20,22,24,24,26,28,28,30,32,32,34,36,36,38,40,40,42,44,88,89,91,91,93,95,95,97,99,99,101,103,103,105,107,107,109,111,111,113,115,115,117,119,119,121,123,123,125,127,127,129,131,131,133,135,135,137,139,139,141,143,143,145,147,147,149,151,199,200,202,202,204,206,206,208,210,210,212,214,214,216,218,218,220,222,222,0,4,4,8,12,12,16,20,20,24,28,28,32,36,36,40,44,87,88,91,91,95,99,99,103,107,107,111,115,115,119,123,123,127,131,131,135,139,139,143,147,147,151,152,198,199,202,202,206,210,210,214,218,218,222,4,4,12,20,20,28,36,36,44,45,86,87,91,91,99,107,107,115,123,123,131,139,139,147,152,197,198,202,202,210,218,218,4,20,20,36,45,85,86,91,139,152,153,196,197,202,20,45,46,84,85,91,139,153,154,195,196,202,20,46,47,83,84,91,139,154,155,194,195,202,20,47,48,82,83,91,139,155,156,193,194,202,20,48,49,81,82,91,139,156,157,192,193,202,20,49,50,80,81,91,191,192,202,20,50,51,80,91,107,191,202,218,20,51,52,79,80,107,190,191,218,78,79,107,189,190,218,77,78,107,188,189,218,76,77,107,187,188,218,75,76,107,186,187,218,74,75,107,185,186,218,73,74,107,184,185,218,72,73,107,183,184,218,71,72,107,182,183,218,70,71,107,181,182,218,69,70,107,180,181,218,68,69,107,179,180,218,68,107,123,178,179,218,67,68,123,178,218,20,66,67,123,177,178,20,65,66,123,176,177,20,64,65,123,175,176,20,63,64,123,174,175,20,62,63,123,173,174,20,61,62,123,172,173,20,60,61,123,171,172,20,59,60,123,170,171,20,58,59,123,169,170,20,57,58,123,168,169,20,57,123,139,167,168,20,56,57,139,166,167,20,55,56,139,165,166,20,54,55,139,164,165,20,53,54,139,163,164,20,52,53,139,162,163,20,52,139,157,161,162,20,52,157,158,160,161,20,52,158,159,159,160,20,20,52,159],"T":[6,7,0,0,1,2,2,3,4,5,6,0,2,4,5,5,0,2],"U":[88,89,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,10,11,12,12,13,14,14,15,16,16,17,18,18,19,20,20,21,22,22,23,24,24,25,26,26,27,28,64,65,66,66,67,68,68,69,70,70,71,72,72,73,74,74,75,76,76,77,78,78,79,80,80,81,82,82,83,84,84,85,86,86,87,88,88,0,2,2,4,6,6,8,10,10,12,14,14,16,18,18,20,22,22,24,26,26,28,29,63,64,66,66,68,70,70,72,74,74,76,78,78,80,82,82,84,86,86,88,2,2,6,10,10,14,18,18,22,26,26,29,30,62,63,66,66,70,74,74,78,82,82,86,2,2,10,18,18,26,30,61,62,66,66,74,82,82,2,18,18,30,31,61,66,82,18,31,32,60,61,82,18,32,33,59,60,82,18,33,34,58,59,82,18,34,35,57,58,82,18,35,36,56,57,82,18,36,37,55,56,82,18,37,38,54,55,82,18,38,39,53,54,82,18,39,40,52,53,82,18,40,41,51,52,82,18,41,42,50,51,82,82,18,42,49,50,82,82,42,43,48,49,82,82,43,44,47,48,82,82,44,45,46,47,82,82,45,46],"V":[9,10,0,2,3,4,4,5,6,7,8,9,9,0,1,2,4,6,7,9,1,2,6,7,7,1,2],"Z":[14,15,0,0,1,2,2,3,4,4,5,6,6,7,8,8,9,10,10,11,12,12,13,14,0,2,4,4,6,8,8,10,12,12,14,0,0,4,8,8,12,0]};

// Inter Display 620, cap height 1490. Every solid has two tessellated
// ends and a single closed skin wrapping its exterior and counters.
const typeDepth=.48, typeBevel=.023;
const surfaces=new Map();
function makeLetter(c,triangulate){
 const loops=layerRings(alphabet.indexOf(c)+5);
 const halfD=typeDepth*.5, radius=typeBevel;
 const vertices=[],indices=[],edges=[],inset=[],holes=[];
 let count=0;
 const stroke=(a,b)=>{
   const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
   return [dy/l,-dx/l]
 };
 for(const loop of loops){
   const n=loop.length;
   if(count)holes.push(count);
   const turns=loop.map(([x,y],j)=>{
     const n0=stroke(loop[(j+n-1)%n],loop[j]),n1=stroke(loop[j],loop[(j+1)%n]);
     const k=1+n0[0]*n1[0]+n0[1]*n1[1];
     const dx=(n0[0]+n1[0])/k,dy=(n0[1]+n1[1])/k;
     const m=Math.hypot(dx,dy),smooth=[dx/m,dy/m];
     inset.push(x-dx*radius,y-dy*radius);
     count++;
     return {x,y,dx,dy,prev:k>1.82?smooth:n0,next:k>1.82?smooth:n1}
   });
   for(let j=0;j<n;j++)edges.push([turns[j],turns[(j+1)%n]])
 }
 if(triangulate)return triangulate(inset,holes);
 for(const side of [1,-1]){
   for(let i=0;i<inset.length;i+=2)vertices.push(inset[i],inset[i+1],halfD*side,0,0,side)
 }
 const caps=capIndex[c];
 for(let i=0;i<caps.length;i+=3){
   const a=caps[i],b=caps[i+1],d=caps[i+2];
   indices.push(a,b,d,count+a,count+d,count+b)
 }
 // The hard joins have independent normals on either side. Each smooth
 // junction has a common tangent. Both use the same watertight positions.
 const span=[];
 for(let k=4;k>=-4;k--){
   const angle=Math.abs(k)*PI/8;
   const cs=Math.abs(k)===4?0:cos(angle),sn=sin(angle);
   if(k===0)span.push([0,-halfD+radius,1,0]);
   const sign=k>0?-1:1;
   span.push([radius*(cs-1),sign*(halfD-radius+radius*sn),cs,sign*sn])
 }
 for(const [a,b] of edges){
   const start=vertices.length/6;
   for(const [dr,z,radial,axis] of span){
     vertices.push(a.x+a.dx*dr,a.y+a.dy*dr,z,a.next[0]*radial,a.next[1]*radial,axis,
                   b.x+b.dx*dr,b.y+b.dy*dr,z,b.prev[0]*radial,b.prev[1]*radial,axis)
   }
   for(let k=0;k<span.length-1;k++){
     const i=start+2*k;
     indices.push(i,i+1,i+2,i+1,i+3,i+2)
   }
 }
 return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),caps:caps.length,loops}
}
function solid(c){
 if(!surfaces.has(c))surfaces.set(c,makeLetter(c));
 return surfaces.get(c)
}
// Moving type is a single object per slot. The next silhouette is
// introduced edge-on, at the common projected profile of the two solids.
function letterPose(f,g){
 const {first,second,half,ht,phase,x,y}=g;
 const right=phase>=.5,letter=right?second:first;
 const u=x/f.ink;
 const theta=PI*phase,fold=sin(theta)**2;
 const scale=min(ht*1.16,half*2/letter.w);
 const rx=(-.236+.038*cos(.54*f.t+u*3)+.104*f.my)*(1.-fold);
 const ry=(-.086+.079*sin(.56*f.t+3.1*u)+.155*f.mx)*(1.-fold)+(right?-1:1)*fold*PI*.5;
 const rz=.009*sin(f.t*.47+4*u)-.114*fold;
 return {letter,x,y,axes:rotation([rx,ry,rz]),scaleX:scale*(1-.956*fold**2),scaleY:ht,scaleZ:ht*(1-.36*fold),fold}
}

// Place both words on a shared series of slots. Extra glyphs grow out
// of the gap between adjacent characters, preserving their reading order.
function arrange(frame,paint){
 const {w,h,t,a,b,f,en,entry,travel,mx,my,ink}=frame;
 const A=typeset(labels[en][a]),B=typeset(labels[en][b]);
 const n=max(A.letters.length,B.letters.length);
 function place(row,i) {
   const m=row.letters.length;
   const j=round(i*(m-1)/(n-1));
   const scale=ink/row.width;
   const height=min(scale*1.065,h*(h<=520?.148:.18));
   if(i===round(j*(n-1)/(m-1))){
     const k=row.letters[j];
     return {...k,x:k.x*scale-ink/2,y:height,half:k.w*scale/2}
   }
   const key=ceil(i*(m-1)/(n-1)),l=row.letters[key-1],r=row.letters[key];
   return {id:-1,x:scale*((l.x+l.w/2+r.x-r.w/2)*.5)-ink/2,y:height,half:0}
 }
 const slide=step(.02,.98,f);
 for(let i=0;i<n;i++){
   const L=place(A,i),R=place(B,i);
   const v=i/(n-1);
   const first=L.id<0?R:L,second=R.id<0?L:R;
   const same=first.id===second.id;
   const phase=same?0:step(.01+.385*v,.605+.385*v,f);
   const surge=sin(phase*PI)**2;
   const half=mix(L.half,R.half,slide);
   if(half<.35)continue;
   const x=mix(L.x,R.x,slide)*(1-.014*travel+.003*sin(t*.58)) - mx*ink*.006;
   const cap=mix(L.y,R.y,slide);
   const born=L.id<0?step(.005,.91,slide):R.id<0?step(.005,.91,1-slide):1;
   const u=x/ink;
   const ht=cap*born*(1-.029*surge)*(1+.007*cos(t*.62+u*3.2))*mix(.89,1,entry);
   const y=cap*(.017*sin(t*.67+u*4.2)-my*.036+.04*surge-.15*(1-entry));
   if(ht>.36)paint({x,y,half,ht,first,second,phase,surge})
 }
}
// Different dyes and drapes, all lit by the same studio.
const moods=[
 [[.64,.044,.32],[1,.223,.118],[1,.657,.21],[0.,.07,.08,.19]],
 [[.40,.126,.87],[.981,.175,.427],[1.,.55,.21],[.72,-.74,.81,-.96]],
 [[.85,.106,.066],[1,.437,.116],[1,.741,.467],[-.65,.96,-.66,.73]],
 [[.15,.231,.84],[.16,.65,.95],[.94,.668,1.],[.83,.23,-.52,.88]],
 [[.84,.041,.14],[1.,.26,.055],[1.,.76,.25],[-.5,-1.,.78,-.31]]
];
function layout(frame){
 const {w,h,ink,t,mx,my,hover,entry,a,b,u,travel}=frame;
 frame.palette=moods[a].map((v,i)=>v.map((q,j)=>mix(q,moods[b][i][j],u)));
 const portrait=step(1.14,.63,w/h);
 const short=step(650,345,h);
 frame.unit=min(w,1.93*h);
 frame.portrait=portrait;
 frame.amplitude=mix(.28,.69,portrait)*min(1.08,h/(.6*frame.unit));
 frame.drift=mix(sin(TAU*a/5),sin(TAU*b/5),u);
 frame.size=min(ink*(.144+.016*portrait),h*mix(.214,.142,short))*(.86+.14*entry)*(1+.010*hover+.045*travel+.006*sin(t*.76));
 frame.cx=w*.5+frame.size*(.019*mx);
 frame.cy=h*.5+frame.size*(.035*sin(.83*t)+.115*portrait-.018*my+.022*travel);
 frame.angles=[-.145+.058*sin(t*.62)+my*.13-.113*travel,
   -.242+.072*sin(t*.53+1.)+mx*.205+.15*travel,
    .086+.027*sin(t*.63+.51)-.027*mx-.135*travel];
 // Horizontal projection of the two opposite cuts on the front face.
 const R=rotation(frame.angles);
 frame.cuts=[-1,1].map(side=>{
   const dx=side*(1-corner*.5),dy=-dx;
   const x=R[0]*dx+R[3]*dy+R[6]*.166;
   const z=R[2]*dx+R[5]*dy+R[8]*.166;
   return frame.cx-w*.5+frame.size*x*6.9/(6.9-z);
 });
 return frame
}
function rotation([rx,ry,rz]){
 const [a,b,c,d,e,f]=[cos(rx),sin(rx),cos(ry),sin(ry),cos(rz),sin(rz)];
 return [c*e,c*f,-d,b*d*e-a*f,b*d*f+a*e,b*c,a*d*e+b*f,a*d*f-b*e,a*c];
}
function markAtlas(host){
 const c=surface(7*64,64),g=c.getContext('2d');
 const letters=host.ownerDocument.querySelectorAll('.mm-brand .mm-glyph');
 g.fillStyle='white';
 for(let i=0;i<7;i++){
   const item=letters[i];g.save();g.translate(i*64+32,32);
   if(!item){g.font='300 52px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('MEMENTO'[i],0,0)}
   else{
     const box=item.viewBox.baseVal;
     g.translate(-box.x-box.width/2,-box.y-box.height/2);
     for(const el of item.querySelectorAll('path,polygon,rect')){
       if(el.tagName==='rect')g.fillRect(...['x','y','width','height'].map(k=>Number(el.getAttribute(k))));
       else g.fill(new Path2D(el.getAttribute('d')||'M'+el.getAttribute('points')+'Z'),'evenodd')
     }
   }
   g.restore();
 }
 return c
}

const sources={
air:`in vec2 uv;
out vec4 color;
void main(){
 vec2 q=(uv-.5)*res/unit;
 vec2 p=q-pointer*vec2(.01,-.01);
 vec2 a=rotate(p,-.37);
 float center=exp(-dot(p,p)*9.);
 float warm=exp(-dot(a*vec2(1.7,4.2),a*vec2(1.7,4.2)));
 float core=exp(-dot(a*vec2(3.2,9.),a*vec2(3.2,9.)));
 vec3 glow=(.06*center*mix(tint1,tint3,.5)+.082*warm*tint2+.06*core*tint3)*(1.+.26*travel);
 float alpha=.7*center+.15*warm;
 vec3 bg=vec3(.028)*alpha+glow*.34*enter;
 color=vec4(bg,alpha);
}
`,
assemble:`in vec2 uv;
out vec4 color;
uniform sampler2D letters;
uniform float height;
void main(){
 vec4 under=texture(background,uv);
 float v=(gl_FragCoord.y-.5*res.y)/height+.5;
 if(v<0.||v>1.){color=under;return;}
 vec4 ink=texture(letters,vec2(uv.x,v));
 color=ink+under*(1.-ink.a);
}
`,
common:`precision highp float;
precision highp int;
precision highp sampler2DArray;
uniform vec2 res, pointer;
uniform vec3 tint1, tint2, tint3;
uniform vec4 flow;
uniform float time, travel, enter, unit, span, portrait, drift, amplitude;
uniform sampler2DArray shapes;
uniform sampler2D background;
const float PI=3.14159265359;
float sat(float v){return clamp(v,0.,1.);}
float sq(float a){return a*a;}
float bell(float x){return 1./(1.+x*x);}
float spark(float x){return bell(x)*bell(x);}
float random(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
vec2 rotate(vec2 p,float a){return vec2(cos(a)*p.x-sin(a)*p.y,sin(a)*p.x+cos(a)*p.y);}
float field(vec2 p,float layer,float soft){
 vec2 uv=clamp(p*(.5/1.26)*(319./320.)+.5,vec2(.5/320.),vec2(319.5/320.));
 vec4 z=textureLod(shapes,vec3(uv,layer),0.);
 return (dot(mix(z.rg,z.ba,soft),vec2(256.,1.))/257.-.5)*5.;
}
float liquid(float x,float y,float f,float roundness){
 float w=f*(1.-f);
 return mix(x,y,f)-w*((sqrt(sq(x-y)+.023)-.1517)*.91+roundness);
}
`,
curves:`// Silk filaments use independent curves. The glyph field has its own phase.
vec2 thread(float t,float v,float group,float t0){
 t0*=.42;
 float signY=1.-2.*group;
 float k=t*PI;
 float a=group*2.7+t0*.34;
 float c=.59*sin(k*(1.16+.15*flow.z)-.12+group*.3+flow.x+.108*sin(a));
 float d=.18*sin(k*2.06+group*1.52-t0*.38+flow.y);
 float z=.48*sin(k*1.46+a+flow.z)+.31*cos(k*2.4-t0*.4);
 float twist=k*(1.43+.4*flow.w)-a-.63+flow.w+.76*sin(2.5*k+t0*.14);
 float pinch=.55+.45*cos(k*2.3-.34*t0+flow.y);
 float radius=(.15+.16*pinch)*(.88+travel*.09)*(.85+.15*enter);
 vec2 bend=vec2(.095*sin(k*1.39+flow.z+.34*t0+1.9*group),.084*cos(k*1.4+t0*.48+flow.x));
 vec2 axis=vec2(t+flow.z*.026+signY*travel*.035*sin(k*1.5+a),signY*(c+d+flow.w*.12));
 vec2 sheet=radius*v*vec2(.87*cos(twist),1.27*sin(twist+.45))+.095*v*v*vec2(sin(twist*2.),cos(twist*2.1));
 vec2 parallax=(.025+.032*z)*vec2(pointer.x,-pointer.y);
 return (axis+bend+sheet+parallax)*vec2(.595,amplitude)*(.93+.07*enter)*(1.+.071*z);
}
vec3 silkColor(float t,float v,float g){
 float x=t+.065*v;
 vec3 hue=mix(tint1,tint2,smoothstep(-.76,.18,x));
 hue=mix(hue,tint3,smoothstep(.04,.77,x));
 float lit=sin(x*5.72+flow.z+time*.21+g*1.95+v*.78);
 return mix(hue,vec3(1.,.876,.714),.46*pow(max(lit,0.),6.)+.16*step(.94,abs(v)));
}
`,
dust:`in vec2 coord;
in vec3 ink;
flat in float glyph;
uniform sampler2D marks;
out vec4 color;
void main(){
 float f;
 if(glyph<0.)f=1.-smoothstep(.08,1.,length(coord));
 else f=texture(marks,(vec2(glyph,0.)+.5+coord*vec2(.5,-.5))/vec2(7.,1.)).a;
 color=vec4(ink*f,0.);
}
`,
exit:`in vec3 worldPos,worldN;
uniform vec4 sizeXY;
out vec4 color;
void main(){
 // Camera-space exit point and back normal, captured with front culling.
 color=vec4(.5+.5*normalize(worldN).xy,.5+worldPos.z/(sizeXY.w*3.4),1.);
}
`,
filament:`uniform float group, count, steps;
out vec3 ink;
out float across;
void main(){
 float fi=float(gl_InstanceID);
 float s=fi/(count-1.);
 float v=(s*2.-1.);
 float t=2.7*float(gl_VertexID/2)/steps-1.35;
 float jitter=random(vec2(fi,group))-.5;
 float sheet=v+.0035*jitter;
 vec2 pos=thread(t,sheet,group,time);
 vec2 dp=thread(t+.002,sheet,group,time)-pos;
 vec2 perp=normalize(vec2(-dp.y,dp.x)+.00000001);
 float lit=pow(.5+.5*sin(v*4.4-t*3.2+time*.134+group),4.);
 float glow=pow(.5+.5*cos(v*12.7+t*4.+time*.22),8.);
 float light=(.042+.121*lit+.108*glow+.078*pow(abs(v),11.))*(1.+jitter*.72);
 if(gl_InstanceID==0 || fi==count-1.)light+=.31;
 float bend=1.-smoothstep(.26,1.,abs(t));
 float fade=(1.-smoothstep(.34,.534,abs(pos.x*unit/res.x)))*(1.-smoothstep(.322,.431,abs(pos.y*unit/res.y)));
 float fiber=mix(.78,1.3,smoothstep(660.,2048.,unit));
 float gain=mix(.99,.52,group)*smoothstep(0.,.40,abs(t)+.09);
 float strength=gain*light*(.63+.37*bend)*fade*(1.+.14*travel)*enter*sqrt(unit/1250.)*94./count;
 across=float(gl_VertexID&1)*2.-1.;
 ink=silkColor(t,v,group)*strength*mix(1.,1.62,portrait);
 gl_Position=vec4((pos*unit+perp*across*fiber)*2./res,0.,1.);
}
`,
glow:`in vec2 uv;
uniform vec2 offset;
uniform float first;
out vec4 color;
void main(){
 vec2 d=offset;
 vec3 sum=texture(background,uv).rgb*.25;
 sum+=texture(background,uv+d).rgb*.125;
 sum+=texture(background,uv-d).rgb*.125;
 sum+=texture(background,uv+vec2(-d.x,d.y)).rgb*.125;
 sum+=texture(background,uv+vec2(d.x,-d.y)).rgb*.125;
 sum+=texture(background,uv+vec2(d.x*1.67,0.)).rgb*.0625;
 sum+=texture(background,uv-vec2(d.x*1.67,0.)).rgb*.0625;
 sum+=texture(background,uv+vec2(0.,d.y*1.67)).rgb*.0625;
 sum+=texture(background,uv-vec2(0.,d.y*1.67)).rgb*.0625;
 color=vec4(max(sum-vec3(.011*first),vec3(0.)),0.);
}
`,
haze:`in vec2 uv;
uniform sampler2D bloom, halo;
out vec4 color;
void main(){
 vec3 light=texture(bloom,uv).rgb*.42+texture(halo,uv).rgb*.64;
 // Treat the envelope of the filaments as a shallow transparent wave.
 float height=dot(light,vec3(.295,.59,.115));
 vec3 n=normalize(vec3(-3.2*dFdx(height),-3.2*dFdy(height),1.));
 vec3 ray=refract(vec3(0.,0.,-1.),n,1./1.33);
 vec4 fog=texture(background,uv+ray.xy*.006*unit/res);
 color=vec4(fog.rgb+light,max(fog.a,light.r));
}
`,
lens:`in vec2 uv;
out vec4 color;
uniform mat3 spin;
uniform vec2 center;
uniform float zoom, shape, halfDepth, cutCorner;
uniform vec2 layers;
const float focal=6.9;

float opening(vec2 p){
 float soft=smoothstep(.01,.246,shape*(1.-shape));
 float a=field(p,layers.x,soft);
 if(shape<.0001)return a;
 float b=field(p,layers.y,soft);
 if(shape>.9999)return b;
 return liquid(a,b,shape,.126);
}
float outside(vec2 p){
 vec2 d=abs(p)-1.;
 float box=length(max(d,0.))+min(max(d.x,d.y),0.);
 return max(box,(abs(p.x-p.y)-(2.-cutCorner))*.70710678);
}
float contour(vec2 p){
 return max(outside(p),-opening(p));
}
// Micro bevel along the optical edges. The diagonal cuts remain planar.
float profile(vec3 p){
 float sd=contour(p.xy);
 float r=mix(.007,.012,smoothstep(.70,.86,max(abs(p.x),abs(p.y))));
 vec2 d=vec2(sd,abs(p.z)-halfDepth)+r;
 return length(max(d,0.))+min(max(d.x,d.y),0.)-r;
}
vec3 normalAt(vec3 p,float eps){
 vec2 e=vec2(eps,0.);
 return normalize(vec3(profile(p+e.xyy)-profile(p-e.xyy),
                       profile(p+e.yxy)-profile(p-e.yxy),
                       profile(p+e.yyx)-profile(p-e.yyx))+vec3(.0000001));
}
vec3 dispersed(vec2 q,vec2 off){
 vec2 s=off*zoom/res;
 vec2 p=q+s;
 vec2 spread=s*.051;
 return vec3(texture(background,p+spread).r,texture(background,p).g,texture(background,p-spread).b);
}
// Long rectangular reflectors, a thin white card and a warm bounce.
vec3 studio(vec3 r,vec3 p,float width){
 vec3 v=normalize(r+.28*p+.051*vec3(sin(time*.64),cos(time*.45),0.));
 float a=v.x+.32*v.y;
 float b=v.y-.19*v.x;
 float glint=bell((a+.69)*14.)*.76+spark((b-.68)*28.)*1.25+
   spark((a-.81)*34.)*1.51+spark((b+.41)*50.)*.69;
 float kicker=bell((v.x-.3*v.y-.76)*9.)+.52*bell((b+.74)*16.);
 float soft=bell((a+.54)*3.)*.52+bell((b-.54)*2.8)*.49;
 float bar=spark((b-.273)*width)*.63+spark((a+.34)*width*.9)*.38;
 return vec3(1.,.941,.898)*(glint+soft+bar)+tint3*kicker;
}
void main(){
 vec2 screen=(uv*res-center)/zoom;
 vec4 behind=texture(background,uv);
 mat3 inv=transpose(spin);
 vec3 rd=normalize(vec3(screen,-focal));
 vec3 dir=inv*rd;
 vec3 origin=inv*vec3(0.,0.,focal);
 vec3 front=origin+dir*((halfDepth-origin.z)/dir.z);
 vec2 stepDir=dir.xy/(-dir.z);
 vec3 pos=front;
 float px=1./zoom;
 float sd=profile(pos);
 float cov=1.;
 float slope=max(.0001,length(stepDir));
 float aperture=opening(front.xy),outer=outside(front.xy);
 float edge=max(outer,-aperture);
 float side=max(abs(front.x),abs(front.y));
 float rounding=mix(.007,.012,smoothstep(.70,.86,side));
 if(edge>2.*halfDepth*slope+1.3*px)discard;
 vec3 raw=vec3(0.,0.,1.);
 if(edge> -rounding-.0001){
   float climb=0.,least=100.;
   vec3 best=pos;
   for(int i=0;i<22;i++){
     if(sd<least){least=sd;best=pos;}
     if(sd<.16*px || climb>halfDepth*2.+px*1.5)break;
     float wall=contour(pos.xy);
     float inc=max(sd*(-dir.z),max(0.,wall)/slope);
     climb+=max(inc,px*.06)*.93;
     pos=front+vec3(stepDir,-1.)*climb;
     if(pos.z< -halfDepth-px*1.5)break;
     sd=profile(pos);
   }
   if(least>px*1.05)discard;
   pos=best;
   raw=normalAt(pos,max(.0015,.47*px));
   cov=1.-smoothstep(.19*px,.99*px,least);
 }
 vec2 p=pos.xy;
 float dst=-contour(p);
 float outD=-outside(p);
 float hole=opening(p);
 float depth=halfDepth-pos.z;
 float sideWall=smoothstep(.002,.021,depth);
 float inner=step(hole,outD);
 float face=smoothstep(.003,.028,dst);
 vec2 e=vec2(max(.005,px),0.);
 vec2 grad=normalize(vec2(contour(p+e)-contour(p-e),contour(p+e.yx)-contour(p-e.yx))+.0000001);
 float w=sin(time*.49);
 float thin=mix(.028,.014,inner);
 float layer=bell(dst*1.07/thin);
 float facing=1.-sideWall;
 float tilt=dot(p,vec2(.71,-.53));
 vec3 n=raw;
 n.xy+=.066*p+.014*vec2(sin(7.*p.y+time*.52),cos(5.*p.x-.48*time));
 n.xy+=grad*(.123*layer+.032*spark((dst-thin*1.51)*48.))*facing;
 n=normalize(spin*normalize(n));
 float nd=sat(dot(n,-rd));
 vec3 reflected=reflect(rd,n);
 vec3 tr=refract(rd,n,1./1.496);
 float fres=.042+.958*pow(1.-nd,4.6);
 vec3 trLocal=inv*tr;
 float path=clamp((pos.z+halfDepth)/max(.21,-trLocal.z),0.,.70);
 vec3 back=pos+trLocal*path;
 float rear=contour(back.xy);
 vec2 rearN=normalize(vec2(contour(back.xy+e)-contour(back.xy-e),contour(back.xy+e.yx)-contour(back.xy-e.yx))+.0000001);
 float rearHit=smoothstep(-.032,.024,rear);
 float rearRoll=bell((rear+.012)*54.);
 float bounce=rearHit*abs(dot(rearN,normalize(trLocal.xy+.00001)));
 vec2 shift=(tr.xy-rd.xy)*path*1.19-(spin*vec3(rearN,0.)).xy*(.069*rearRoll+.152*bounce);
 shift+=p*.036+.007*vec2(sin(p.y*4.+time*.35),sin(p.x*4.+time*.35));
 vec3 scene=dispersed(uv,shift);
 float spectrum=sat(.49+tilt*.46+.079*w+.05*sin(3.*p.x+time*.44)+.09*(1.-nd));
 vec3 dye=mix(tint1,tint2,smoothstep(.03,.58,spectrum));
 dye=mix(dye,tint3,smoothstep(.53,1.04,spectrum));
 float film=p.y-.54*p.x-.21*w;
 float fold=bell((film-.74)*6.)+.61*bell((film+.88)*5.5)+.46*bell((film+.36)*4.);
 float ambient=.125+.106*fold+.11*sat(-p.y)+.04*sat(p.x)+.036*bell((p.x+.65)*5.);
 vec3 trans=mix(vec3(.91,.91,.89),dye*vec3(1.,.95,.94),.50);
 vec3 c=scene*trans*(.975-.38*rearHit)+dye*ambient*1.06;
 c+=vec3(.055,.041,.046)*fold+.021*vec3(1.,.76,.68);
 c+=studio(reflected,p.xyy,34.)*(.069+.36*layer+.31*fres)*(.71+.29*nd);
 float spec=pow(max(0.,dot(reflected,normalize(vec3(-.57,.61,.59)))),44.);
 c+=vec3(1.,.91,.83)*spec*(.08+.39*layer);
 c+=dye*(.26*rearRoll+.265*layer+.134*rearHit+.084*bell((outD-.038)*60.));
 c+=vec3(1.,.84,.706)*spark((rear+.013)*162.)*(.24+.32*spectrum);
 float glint=spark((dst-.013)*272.)*.92;
 float edgeBand=spark((hole-.010)*275.)*.82;
 float light=dot(grad,normalize(vec2(-.64,.77)));
 float ledge=abs(pos.z);
 vec3 rim=vec3(1.,.96,.91)*(glint*(1.-inner)+edgeBand*inner)*(.27+.66*abs(light));
 c+=rim*facing;
 // Thin dark and lit returns around the polished inside wall, with a
 // sliding studio reflection that is separate from the transmitted image.
 float contrast=.25*bell((dst-thin*.58)*73.)+.28*bell((rear+.067)*58.);
 c*=1.-contrast;
 vec2 panel=rotate(p,.56);
 float slide=panel.y-.32*sin(time*.47)-pointer.x*.18;
 float card=.102*bell((slide-.51)*8.)+.16*spark((slide-.576)*69.)+.073*bell((slide+.527)*13.);
 c+=vec3(1.,.857,.827)*card;
 c+=dye*.152*bell((outD-.026)*109.)*sin(8.*panel.x+time*.64);
 c+=vec3(1.,.84,.77)*(.46*bell((rear+.011)*251.)+.54*bell((dst-.091)*170.))*(.5+.5*light);
 c+=vec3(.115,.061,.03)*layer;
 float cut=sat(.54+dot(raw.xy,vec2(.36,.43)));
 float rimline=bell((depth-.014)*170.)+.39*bell((depth-.301)*131.);
 float facingBack=bell((ledge-halfDepth+.019)*65.);
 float streaks=.35*bell((depth-.16)*100.)+.25*bell((depth-.12)*55.);
 vec3 reflectedLight=studio(reflected,vec3(p,pos.z*2.7),25.);
 vec3 wall=dye*(.105+.34*cut+.31*rimline+.15*streaks)+scene*dye*.21;
 wall+=reflectedLight*(.072+.235*cut+.17*rimline)+vec3(1.,.76,.64)*streaks;
 wall+=facingBack*dye*.285;
 wall*=mix(.98,.67,inner);
 c=mix(c,wall,sideWall);
 c+=vec3(.55,.55,.50)*spark((dst-.004)*292.)*(.72+.24*light)*facing;
 c=mix(c,vec3(1.,.915,.864),.39*fres);
 // Compress highlights gently. Bring colour back before specular clipping.
 c=1.-exp(-pow(max(vec3(0.),c),vec3(1.19))*1.42);
 c+=.22*vec3(1.,.944,.918)*pow(max(0.,dot(reflected,normalize(vec3(-.72,.47,.29)))),14.);
 c+=vec3(.31)*spark((dst-.014)*170.)*facing;
 c+=.39*rim;
 c+=dye*(.13*layer+.084*sideWall+.04*facing+.17*rearRoll);
 float lum=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(lum),c,1.31);
 c+=vec3(.47,.45,.39)*spark((rear+.024)*195.)*spark((panel.x-.32*sin(time*.87))*.93);
 c+=vec3(.18,.12,.08)*spark((dst-.011)*240.);
 // The text stays optically continuous under the broad face. The inside
 // edge and sidewall retain the larger offset of the refracted ray.
 float letter=smoothstep(.285,.68,max(behind.b,behind.g));
 vec3 clean=behind.rgb*mix(vec3(1.),dye,.24)+dye*.093;
 c=mix(c,clean,.49*letter*face*(1.-.44*rearRoll));
 // Two short, moving reflections along the outer polished bevel.
 float lobe=bell((outD-.012)*190.);
 float fleck=spark((p.x+.54-.34*sin(time*.54)) * 16.)*step(0.,p.y)+
             spark((p.y+.39-.37*cos(time*.46)) * 19.)*step(0.,p.x);
 c+=vec3(.69,.60,.51)*fleck*(.21*layer+.9*lobe)*step(.15,hole);
 c+=(random(floor(gl_FragCoord.xy))-.5)*.024;
 color=mix(behind,vec4(min(c,vec3(1.)),1.),cov);
}
`,
quad:`uniform vec4 rect;
out vec2 uv;
void main(){
 vec2 s=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1));
 uv=(rect.xy+s*rect.zw)/res;
 gl_Position=vec4(uv*2.-1.,0.,1.);
}
`,
specks:`out vec2 coord;
out vec3 ink;
flat out float glyph;
void main(){
 // The characters inhabit the whole background. A travelling wave lifts
 // consecutive columns; the glyphs keep their own horizontal positions.
 float id=float(gl_InstanceID);
 float lane=mod(id,8.);
 float i=floor(id/8.);
 float dust=step(17.,i);
 float a=random(vec2(id,.3)),b=random(vec2(id,3.8));
 float x=mix((i+.5+(.7*a-.35)+.34*(mod(lane,2.)-.5))/17.-.5,a-.5,dust);
 float row=mix((lane+.5+.76*(b-.5))/8.-.5,b-.5,dust);
 float phase=11.*x-time*.43+1.94*row;
 float pulse=sin(phase)*.72+.28*sin(phase*1.53-.42+row*3.1);
 float lift=.053*pulse+.021*cos(x*5.2+row*5.8+.24*time);
 float z=.5+.5*sin(phase-.61);
 vec2 p=vec2(x+.0038*cos(phase),row*.87+lift);
 p+=vec2(pointer.x,-pointer.y)*(.003+.007*b);
 float size=(9.1+5.*b+1.2*z)*clamp(unit/1200.,.75,1.56)*(1.+.32*portrait);
 size=mix(size,(1.15+1.94*b*b)*clamp(unit/1200.,.62,1.52),dust);
 coord=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
 vec2 sprite=rotate(coord,.10*cos(phase));
 float edge=(1.-smoothstep(.37,.5,abs(p.x)))*(1.-smoothstep(.30,.46,abs(p.y)));
 float mask=smoothstep(.082,.20,length(p*res/unit))*edge;
 float energy=mix(.16+.153*a+.13*z,.13+.21*a,dust)*mask*enter;
 vec3 tint=mix(tint1,tint2,smoothstep(-.39,.10,x));
 tint=mix(tint,tint3,smoothstep(.04,.40,x));
 ink=mix(tint,vec3(1.,.88,.8),.44)*energy;
 glyph=dust>.5?-1.:mod(i+lane*3.,7.);
 gl_Position=vec4((p*res+sprite*size*.5)*2./res,0.,1.);
}
`,
thread:`in vec3 ink;
in float across;
out vec4 color;
void main(){
 color=vec4(ink*(1.-abs(across)),0.);
}
`,
type:`in vec3 localPos,worldPos,worldN;
in float faceSlope;
out vec4 color;
uniform vec4 sizeXY,optical;
uniform sampler2D exits;

vec3 prism(vec2 p,vec2 shift){
 vec2 d=shift/res;
 return vec3(texture(background,p+d*1.039).r,texture(background,p+d).g,texture(background,p+d*.961).b);
}
vec3 environment(vec3 r,float y,float x){
 float w=time*.284;
 float a=r.x-.30*r.y+.11*sin(w);
 float b=r.y+.16*r.x+.11*cos(w*.83)+.39*y;
 float white=bell((a+.52)*7.)*.55+bell((a-.78)*5.)*.46;
 white+=spark((b-.46)*11.)*.60+spark((b+.48)*12.)*.51;
 white+=.121+.28*bell((b-.065)*2.65);
 vec3 dye=mix(tint1,tint3,smoothstep(-.50,.50,x));
 return white*vec3(.97,.98,1.)+dye*(.13+.45*bell((r.x+.63*r.z+.15*y)*4.7));
}
void main(){
 float H=sizeXY.w;
 vec2 screen=gl_FragCoord.xy+vec2(0.,(res.y-optical.w)*.5);
 vec3 point=worldPos;
 float u=point.x/span;
 float t=.39*time;
 float height=localPos.y;
 float cap=smoothstep(.04,.94,abs(faceSlope));
 vec3 eye=normalize(point-vec3(0.,0.,optical.z));
 vec3 N=normalize(worldN);
 vec3 ray=refract(eye,N,1./1.51);
 // Refine the second surface along the bent ray. The thickness tends to
 // zero at the silhouette, including the inside of a curved counter.
 vec2 q=gl_FragCoord.xy/vec2(res.x,optical.w);
 vec4 back=texture(exits,q);
 float path=clamp(point.z-(back.b-.5)*(3.4*H),0.,H*1.6);
 vec2 slope=ray.xy/max(.33,-ray.z);
 vec4 rear=texture(exits,q+path*slope/vec2(res.x,optical.w));
 if(rear.a>.98){
    float z2=(rear.b-.5)*3.4*H;
    path=clamp(point.z-z2,0.,1.6*H);
    back=rear;
 }
 vec2 exitXY=(back.rg*2.-1.);
 vec3 exitN=normalize(vec3(exitXY,-sqrt(max(.0001,1.-dot(exitXY,exitXY)))));
 vec3 airRay=refract(ray,-exitN,1.51);
 vec2 bend=path*(slope-eye.xy/max(.5,-eye.z));
 if(dot(airRay,airRay)>.05)bend+=.28*H*(airRay.xy-eye.xy);
 vec3 transmitted=prism(screen/res,bend);
 vec3 reflected=reflect(eye,N);
 vec3 lights=environment(reflected,height,u);
 float cosine=clamp(dot(N,-eye),0.,1.);
 float fresnel=.043+.957*pow(1.-cosine,5.);
 float a=height+.12*sin(5.2*u-t)+.37*reflected.y-.32*u-.08+.09*pointer.y;
 float grad=smoothstep(-.56,.74,a);
 vec3 pearl=mix(vec3(.608,.618,.675),vec3(.862,.856,.84),grad);
 pearl+=vec3(.179,.182,.197)*bell((a+.93)*6.);
 pearl-=vec3(.115,.101,.091)*bell((a+.457)*6.2);
 pearl+=vec3(.118,.115,.109)*bell((a-.57)*4.2);
 pearl+=.094*lights;
 vec3 dye=mix(tint1,tint3,smoothstep(-.48,.48,u));
 pearl+=dye*.045*bell((a+.8)*2.85);
 pearl+=transmitted*.38*exp(-path/H*.45);
 // Continuous polished return. Only real walls and the tiny bevel use
 // this material; no screen-space contour or shadow copies of the face.
 float depth=localPos.z/.24;
 float stripe=bell((depth-.30-.19*sin(4.*u+.74*t+height))*4.7);
 float lit=clamp(dot(N,normalize(vec3(-.84,.77,.24)))*.5+.5,0.,1.);
 vec3 wall=vec3(.104,.108,.122)+vec3(.186,.177,.169)*lit;
 wall+=lights*(.24+.30*stripe+.12*fresnel)+transmitted*.39;
 wall+=dye*(.06+.10*(1.-lit)+.058*stripe);
 wall*=.87+.13*depth;
 wall+=.082*bell((depth+.86)*8.);
 vec3 c=mix(wall,pearl,cap);
 c=mix(c,vec3(.78,.78,.81)+.12*lights,.475*smoothstep(.97,1.,optical.y));
 c+=(random(floor(screen))-.5)*.014;
 color=vec4(clamp(c,0.,1.),1.);
}
`,
vertex:`layout(location=0) in vec3 point;
layout(location=1) in vec3 vertexNormal;
uniform mat3 orientation;
uniform vec4 sizeXY,optical;
out vec3 localPos,worldPos,worldN;
out float faceSlope;
void main(){
 vec3 scale=vec3(sizeXY.zw,optical.x);
 vec3 world=orientation*(point*scale)+vec3(sizeXY.xy,0.);
 // The same perspective and depth range are shared by all characters.
 float w=1.-world.z/optical.z;
 gl_Position=vec4(2.*world.xy/vec2(res.x,optical.w),-world.z/(.45*res.y),w);
 localPos=point;
 worldPos=world;
 worldN=normalize(orientation*(vertexNormal/scale));
 faceSlope=vertexNormal.z;
}
`
};

// Pre-filter each distance map in its own local frame. A separable
// three-box approximation avoids cusps at topology changes during a morph.
function polished(src,n,r){
 let a=src.slice(),b=new Float32Array(src.length);
 const size=1/(2*r+1);
 for(let turn=0;turn<6;turn++){
   const stride=turn%2?n:1;
   for(let j=0;j<n;j++){
     let start=turn%2?j:j*n;
     let sum=(r+1)*a[start];
     for(let i=1;i<=r;i++)sum+=a[start+i*stride];
     for(let i=0;i<n;i++){
       b[start+i*stride]=sum*size;
       sum+=a[start+min(n-1,i+r+1)*stride]-a[start+max(0,i-r)*stride]
     }
   }
   const hold=a;a=b;b=hold
 }
 return a
}
function optics(gl,host){
 const buffers=[],textures=[],programs=[],W=320;
 function shader(v,f){
   const p=gl.createProgram();programs.push(p);
   for(const [kind,name] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
     const s=gl.createShader(kind);
     gl.shaderSource(s,'#version 300 es\n'+sources.common+(name==='filament'?sources.curves:'')+sources[name]);
     gl.compileShader(s);
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(name+' '+gl.getShaderInfoLog(s));
     gl.attachShader(p,s);gl.deleteShader(s)
   }
   gl.linkProgram(p);
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(f+' '+gl.getProgramInfoLog(p));
   const loc={};
   for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
     const {name}=gl.getActiveUniform(p,i);loc[name]=gl.getUniformLocation(p,name)
   }
   return {p,loc}
 }
 const air=shader('quad','air'),silk=shader('filament','thread'),specks=shader('specks','dust');
 const blur=shader('quad','glow'),haze=shader('quad','haze'),type=shader('vertex','type'),exitSurface=shader('vertex','exit'),assembly=shader('quad','assemble'),glass=shader('quad','lens');
 const TEX=gl.TEXTURE_2D,LAYERS=gl.TEXTURE_2D_ARRAY,FB=gl.FRAMEBUFFER;
 function bind(num,target,tex){
   gl.activeTexture(gl.TEXTURE0+num);gl.bindTexture(target,tex)
 }
 function texture(num,target=TEX){
   const handle=gl.createTexture();textures.push(handle);
   bind(num,target,handle);
   for(const which of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(target,which,gl.LINEAR);
   for(const which of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,which,gl.CLAMP_TO_EDGE);
   return handle
 }
 const atlas=texture(3,LAYERS);
 gl.texStorage3D(LAYERS,1,gl.RGBA8,W,W,5);
 const ready=new Set();
 const tmp=new Uint8Array(W*W*4);
 function preload(id){
   if(ready.has(id))return;
   const data=distanceGrid(layerRings(id),W,1.26);
   const soft=polished(data,W,12);
   for(let i=0;i<data.length;i++){
     const n=round(clamp(.5+data[i]/5)*65535);
     const blurred=round(clamp(.5+(soft[i]-.023)/5)*65535);
     tmp[4*i]=n>>8;tmp[4*i+1]=n&255;
     tmp[4*i+2]=blurred>>8;tmp[4*i+3]=blurred&255
   }
   bind(3,LAYERS,atlas);gl.texSubImage3D(LAYERS,0,0,0,id,W,W,1,gl.RGBA,gl.UNSIGNED_BYTE,tmp);
   ready.add(id)
 }
 const marks=texture(4);
 gl.texImage2D(TEX,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,markAtlas(host));
 gl.texParameteri(TEX,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(TEX);
 function target(){
   const fb=gl.createFramebuffer();buffers.push(fb);
   return {fb,tex:texture(0),w:0,h:0}
 }
 const base=target(),mid=target(),shimmer=target(),halo=target(),wide=target();
 let rw,rh,px;
 function to(out,width=rw,height=rh){
   gl.bindFramebuffer(FB,out?.fb||null);
   if(out&&(width!==out.w||height!==out.h)){
     out.w=width;out.h=height;
     bind(0,TEX,out.tex);
     gl.texImage2D(TEX,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
     gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,TEX,out.tex,0);
     if(gl.checkFramebufferStatus(FB)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Frame incompleto')
   }
   gl.viewport(0,0,width,height)
 }
 let f,u;
 function use(program,input){
   u=program.loc;gl.useProgram(program.p);
   gl.uniform2f(u.res,rw,rh);
   gl.uniform2f(u.pointer,f.mx,f.my);
   gl.uniform1f(u.time,f.t);gl.uniform1f(u.travel,f.travel);
   gl.uniform1f(u.drift,f.drift);gl.uniform1f(u.enter,.74+.26*f.entry);
   gl.uniform1f(u.unit,f.unit*px);gl.uniform1f(u.span,f.ink*px);
   gl.uniform1f(u.portrait,f.portrait);gl.uniform1f(u.amplitude,f.amplitude);
   gl.uniform3fv(u.tint1,f.palette[0]);gl.uniform3fv(u.tint2,f.palette[1]);
   gl.uniform3fv(u.tint3,f.palette[2]);gl.uniform4fv(u.flow,f.palette[3]);
   if(input){bind(0,TEX,input.tex);gl.uniform1i(u.background,0)}
   if(u.shapes)gl.uniform1i(u.shapes,3);
   if(u.marks)gl.uniform1i(u.marks,4);
 }
 function quad(x=0,y=0,w=rw,h=rh){
   gl.uniform4f(u.rect,x,y,w,h);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 }
 function spill(dst,src,div,spread,first=0){
   to(dst,max(1,round(rw/div)),max(1,round(rh/div)));
   use(blur,src);gl.uniform2f(u.offset,spread/src.w,spread/src.h);gl.uniform1f(u.first,first);quad()
 }
 // A depth-tested mesh pass restricted to the central band of the scene.
 // RGB exits are resolved into the same allocation once the light has
 // passed through the text. No multisampling is needed on the rest of the site.
 const objects=new Map();
 function upload(c){
   if(objects.has(c))return objects.get(c);
   const shape=solid(c),vao=gl.createVertexArray();
   const vbo=gl.createBuffer(),ibo=gl.createBuffer();
   gl.bindVertexArray(vao);
   gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
   gl.bufferData(gl.ARRAY_BUFFER,shape.vertices,gl.STATIC_DRAW);
   for(let j=0;j<2;j++){
     gl.enableVertexAttribArray(j);
     gl.vertexAttribPointer(j,3,gl.FLOAT,false,24,j*12)
   }
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,shape.indices,gl.STATIC_DRAW);
   gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
   const obj={vao,vbo,ibo,n:shape.indices.length};
   objects.set(c,obj);
   return obj
 }
 const RB=gl.RENDERBUFFER,back=target(),front=gl.createFramebuffer();
 buffers.push(front);
 const backDepth=gl.createRenderbuffer(),frontDepth=gl.createRenderbuffer(),frontInk=gl.createRenderbuffer();
 const modes=Array.from(gl.getInternalformatParameter(RB,gl.RGBA8,gl.SAMPLES));
 const depthModes=Array.from(gl.getInternalformatParameter(RB,gl.DEPTH_COMPONENT24,gl.SAMPLES));
 const samples=modes.filter(n=>n<=4&&depthModes.includes(n)).sort((a,b)=>a-b);
 function attach(target,attachment,format,spp,height){
   gl.bindRenderbuffer(RB,target);
   if(spp)gl.renderbufferStorageMultisample(RB,spp,format,rw,height);
   else gl.renderbufferStorage(RB,format,rw,height);
   gl.framebufferRenderbuffer(FB,attachment,RB,target);
 }
 function drawLetters(){
   const cut=max(0,floor(rh/2-min(rh*.279,f.ink*px*.19)));
   const h=rh-2*cut;
   const update=rw!==back.w||h!==back.h;
   if(update){
     // Detach the old depth storage before resizing the color attachment.
     gl.bindFramebuffer(FB,back.fb);
     gl.framebufferRenderbuffer(FB,gl.DEPTH_ATTACHMENT,RB,null)
   }
   to(back,rw,h);
   if(update){
     attach(backDepth,gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24,0,h);
     if(gl.checkFramebufferStatus(FB)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Superficie di uscita');
     gl.bindFramebuffer(FB,front);
     const spp=rw*h>1350000?(samples.find(n=>n===2)||0):samples.at(-1)||0;
     attach(frontDepth,gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24,spp,h);
     attach(frontInk,gl.COLOR_ATTACHMENT0,gl.RGBA8,spp,h);
     if(gl.checkFramebufferStatus(FB)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Superficie di ingresso');
     gl.bindRenderbuffer(RB,null);gl.bindFramebuffer(FB,back.fb)
   }
   const draws=[];
   arrange(f,slot=>{
     const pose=letterPose(f,slot);
     draws.push({...pose,...upload(pose.letter.c)})
   });
   const focal=f.ink*px*1.72;
   function draw(){
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     for(const g of draws){
       gl.bindVertexArray(g.vao);
       gl.uniformMatrix3fv(u.orientation,false,g.axes);
       gl.uniform4f(u.sizeXY,g.x*px,g.y*px,g.scaleX*px,g.scaleY*px);
       gl.uniform4f(u.optical,g.scaleZ*px,g.fold,focal,h);
       gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0)
     }
   }
   gl.clearColor(0,0,0,0);
   gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
   gl.cullFace(gl.FRONT);use(exitSurface);draw();
   gl.bindFramebuffer(FB,front);
   gl.cullFace(gl.BACK);use(type,mid);
   bind(1,TEX,back.tex);gl.uniform1i(u.exits,1);draw();
   gl.bindVertexArray(null);
   gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,back.fb);
   gl.blitFramebuffer(0,0,rw,h,0,0,rw,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
   to(base);use(assembly,mid);
   gl.uniform1i(u.letters,1);gl.uniform1f(u.height,h);quad()
 }
 function releaseType(){
   for(const {vao,vbo,ibo} of objects.values()){
     gl.deleteVertexArray(vao);gl.deleteBuffer(vbo);gl.deleteBuffer(ibo)
   }
   for(const r of [frontDepth,backDepth,frontInk])gl.deleteRenderbuffer(r);
   objects.clear()
 }
 function paint(frame){
   f=frame;rw=gl.drawingBufferWidth;rh=gl.drawingBufferHeight;px=rw/f.w;
   preload(f.a);if(f.f>0)preload(f.b);
   to(base);gl.disable(gl.BLEND);
   use(air);quad();
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   use(silk);
   const count=f.compact?66:96,steps=f.compact?149:210;
   gl.uniform1f(u.count,count);gl.uniform1f(u.steps,steps);
   for(let g=0;g<2;g++){
     gl.uniform1f(u.group,g);
     gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(steps+1)*2,count)
   }
   use(specks);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,f.compact?212:396);
   gl.disable(gl.BLEND);
   spill(shimmer,base,3,1.1,1);
   spill(halo,shimmer,8,1.55);
   spill(wide,halo,16,2.1);
   to(mid);use(haze,base);
   bind(1,TEX,halo.tex);gl.uniform1i(u.bloom,1);
   bind(2,TEX,wide.tex);gl.uniform1i(u.halo,2);quad();
   drawLetters();
   to(null);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,base.fb);
   gl.blitFramebuffer(0,0,rw,rh,0,0,rw,rh,gl.COLOR_BUFFER_BIT,gl.NEAREST);
   gl.bindFramebuffer(FB,null);
   use(glass,base);
   const z=f.size*px,X=f.cx*px,Y=f.cy*px;
   gl.uniform2f(u.center,X,Y);gl.uniform1f(u.zoom,z);
   gl.uniformMatrix3fv(u.spin,false,rotation(f.angles));
   gl.uniform1f(u.cutCorner,corner);gl.uniform1f(u.halfDepth,.166);gl.uniform1f(u.shape,f.shape);
   gl.uniform2f(u.layers,f.a,f.b);
   quad(X-1.6*z,Y-1.6*z,3.2*z,3.2*z);
 }
 function warm(index,en){
   preload(index);for(const l of typeset(labels[en][index]).letters)upload(l.c)
 }
 function dispose(){
   releaseType();
   for(const h of programs)gl.deleteProgram(h);
   for(const h of buffers)gl.deleteFramebuffer(h);
   for(const h of textures)gl.deleteTexture(h)
 }
 return {paint,warm,dispose}
}

// Device fallback and context-loss recovery. At rest use the original vector
// outlines. While travelling, trace the zero contour of the two small fields.
function canvasEdition(canvas,host){
 const g=canvas.getContext('2d'),atlas=markAtlas(host);
 const sprites=new Map(),rand=seeded(9128);
 const motes=Array.from({length:202},()=>[rand(),rand(),rand(),rand()]);
 function field(id,n){
   if(sprites.has(id))return sprites.get(id);
   const p=new Path2D();
   for(const ring of layerRings(id)){
     ring.forEach(([x,y],j)=>j?p.lineTo(x,y):p.moveTo(x,y));p.closePath()
   }
   const data=distanceGrid(layerRings(id),n,1.26),blur=polished(data,n,5);
   const cell={p,data,blur};sprites.set(id,cell);return cell
 }
 function shape(i,j,f) {
   const n=124;
   const a=field(i,n),b=field(j,n);
   if(f<.001||i===j)return a.p;
   if(f>.999)return b.p;
   const D=new Float32Array(n*n);
   const alpha=f*(1-f),soft=step(.01,.247,alpha),shift=.023;
   for(let k=0;k<D.length;k++){
     const x=mix(a.data[k],a.blur[k]-shift,soft),y=mix(b.data[k],b.blur[k]-shift,soft);
     D[k]=mix(x,y,f)-alpha*((sqrt((x-y)**2+.023)-.1517)*.91+.126)
   }
   const next=new Map(),pt=new Map();
   const dx=2.52/(n-1),path=new Path2D();
   for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){
     const k=y*n+x;
     if((D[k]<0)===(D[k+1]<0)&&(D[k]<0)===(D[k+n]<0)&&(D[k]<0)===(D[k+n+1]<0))continue;
     const cuts=[];
     function edge(q,stride,u,v){
       if((D[q]<0)===(D[q+stride]<0))return;
       const s=D[q]/(D[q]-D[q+stride]),key=2*q+(stride===1?0:1);
       pt.set(key,[(u+(stride===1?s:0))*dx-1.26,(v+(stride===1?0:s))*dx-1.26]);cuts.push(key)
     }
     edge(k,1,x,y);edge(k+1,n,x+1,y);edge(k+n,1,x,y+1);edge(k,n,x,y);
     for(let q=0;q<cuts.length;q+=2){
       const left=cuts[q],right=cuts[q+1];
       for(const [a,b] of [[left,right],[right,left]]){
         if(!next.has(a))next.set(a,[]);next.get(a).push(b)
       }
     }
   }
   for(const first of next.keys()){
     let id=first;path.moveTo(...pt.get(id));
     while(next.has(id)){
       const list=next.get(id);next.delete(id);
       id=next.has(list[0])?list[0]:list[1];
       if(pt.has(id))path.lineTo(...pt.get(id))
     }
     path.closePath()
   }
   return path
 }
 function paint(f){
   const {w,h,t,ink,travel,unit,size,palette,amplitude}=f;
   const X=w/2,Y=h/2,R=rotation(f.angles),dpr=canvas.width/w;
   const dye=(i,a=1)=>'rgba('+palette[i].map(c=>round(c*255)).join(',')+','+a+')';
   const ramp=(x,y,u,v,stops)=>{
     const q=g.createLinearGradient(x,y,u,v);
     for(const [i,c] of stops)q.addColorStop(i,c);
     return q
   };
   g.setTransform(dpr,0,0,-dpr,w*dpr/2,h*dpr/2);
   g.clearRect(-X,-Y,w,h);
   const aura=g.createRadialGradient(0,0,.03*unit,0,0,unit*.53);
   aura.addColorStop(0,dye(1,.17));aura.addColorStop(1,dye(0,0));
   g.fillStyle=aura;g.fillRect(-X,-Y,w,h);
   g.globalCompositeOperation='lighter';
   const flow=palette[3],sw=unit*.58,amp=unit*amplitude;
   g.strokeStyle=ramp(-X,0,X,0,[[0,dye(0,0)],[.24,dye(0)],[.5,dye(1)],[.74,dye(2)],[1,dye(2,0)]]);
   g.lineWidth=max(.49,min(.96,unit/1370));
   const clock=.42*t;
   function strand(q,v,b){
     const k=PI*q,curl=k*1.52-clock*.36+flow[0]+b*1.66;
     const x=sw*(q+.16*v*cos(curl)+.1*sin(k*1.19+clock*.4+b*2.7));
     const y=amp*((1-2*b)*(.69*sin(1.13*k+flow[0]+.14*sin(clock*.4))+.134*sin(2.31*k+.45*clock+b))+v*.262*sin(curl+.57));
     return [x,y]
   }
   for(let b=0;b<2;b++)for(let j=0;j<52;j++){
     const v=j/25.5-1;
     g.globalAlpha=(b?.062:.11)+.089*cos(6*v+.4*clock)**4+(j===0?.146:0);
     g.beginPath();
     for(let i=0;i<=124;i++){
       const [x,y]=strand(i/52-1.2,v,b);
       if(i)g.lineTo(x,y);else g.moveTo(x,y)
     }
     g.stroke()
   }
   motes.forEach(([a,b,c,d],j)=>{
     const lane=j%8,i=floor(j/8);
     const x0=i<17?(i+.5+(.7*a-.35)+.34*((lane%2)-.5))/17-.5:a-.5;
     const row=i<17?(lane+.5+.76*(b-.5))/8-.5:b-.5;
     const phase=11*x0-t*.43+1.94*row;
     const pulse=sin(phase)*.72+.28*sin(phase*1.53-.42+row*3.1);
     const x=w*(x0+.0038*cos(phase)),y=h*(row*.87+.053*pulse+.021*cos(x0*5.2+row*5.8+.24*t));
     const k=clamp(unit/1200,.75,1.56)*(10+4*c)*(1+.31*f.portrait);
     g.globalAlpha=(.15+.12*d+.06*sin(phase))*(1-step(.365,.49,abs(x/w)))*(1-step(.32,.43,abs(y/h)));
     if(i<17){g.save();g.translate(x,y);g.rotate(.10*cos(phase));g.scale(1,-1);g.drawImage(atlas,((i+lane*3)%7)*64,0,64,64,-k/2,-k/2,k,k);g.restore()}
     else{g.fillStyle=dye(2);g.fillRect(x,y,1.3,1.3)}
   });
   g.globalAlpha=1;
   g.globalCompositeOperation='source-over';
   const title=ramp(-ink*.027,-ink*.113,ink*.026,ink*.116,[[0,'#736d72'],[.076,'#f9eee8'],[.21,'#c7c7d1'],[.4,'#9998a3'],[.55,'#e6e5e8'],[.73,'#fffdfa'],[.98,'#bbbcca'],[1,'#eee']]);
   // Canvas uses clipped copies of the live background when WebGL is
   // unavailable. In this coordinate system the image Y axis is reversed.
   function refractPath(mask,dx,dy,magnification,opacity){
     g.save();g.clip(mask,'evenodd');
     g.setTransform(1,0,0,1,0,0);
     g.globalAlpha=opacity;
     g.drawImage(canvas,(dx-X*magnification)*dpr,(dy-Y*magnification)*dpr,canvas.width*(1+magnification),canvas.height*(1+magnification));
     g.restore()
   }
   // Software rendering: project the same solids and cull the hidden
   // faces. The walls are built directly on the two ends of each edge.
   const focal=ink*1.72;
   const letters=[];
   arrange(f,slot=>letters.push(letterPose(f,slot)));
   for(const {letter,x,y,axes:B,scaleX,scaleY,scaleZ} of letters){
     const project=(u,v,r)=>{
       const z=B[2]*u+B[5]*v+B[8]*r,k=focal/(focal-z);
       return [(x+B[0]*u+B[3]*v+B[6]*r)*k,(y+B[1]*u+B[4]*v+B[7]*r)*k,z]
     };
     const text=new Path2D(),walls=[];
     const z=.5*typeDepth*scaleZ,side=B[8]*focal-B[6]*x-B[7]*y>0?1:-1;
     for(const loop of solid(letter.c).loops){
       const end=loop.map(([u,v])=>project(u*scaleX,v*scaleY,z));
       const start=loop.map(([u,v])=>project(u*scaleX,v*scaleY,-z));
       const cap=side>0?end:start;
       cap.forEach(([u,v],j)=>j?text.lineTo(u,v):text.moveTo(u,v));
       text.closePath();
       for(let j=0;j<loop.length;j++){
         const k=(j+1)%loop.length;
         const a=start[j],b=start[k],c=end[k],d=end[j];
         if((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])<=0)continue;
         const path=new Path2D();
         path.moveTo(a[0],a[1]);path.lineTo(b[0],b[1]);path.lineTo(c[0],c[1]);path.lineTo(d[0],d[1]);path.closePath();
         walls.push([a[2]+b[2]+c[2]+d[2],path])
       }
     }
     walls.sort((a,b)=>a[0]-b[0]);
     const shade=ramp(x,y-scaleY,x+.22*scaleY,y+scaleY,[[0,'#444151'],[.21,'#9991a1'],[.44,'#544956'],[.59,'#beb6b7'],[.8,'#483f4b'],[1,'#968674']]);
     g.fillStyle=g.strokeStyle=shade;g.lineWidth=.85/dpr;g.lineJoin='bevel';
     for(const [,wall] of walls){g.fill(wall);g.stroke(wall)}
     refractPath(text,scaleY*.03,-scaleY*.056,.009,.97);
     g.fillStyle=title;g.globalAlpha=.94;g.fill(text,'evenodd');g.globalAlpha=1
   }
   const lens=new Path2D();lens.moveTo(corner-1,1);lens.lineTo(1,1);lens.lineTo(1,corner-1);lens.lineTo(1-corner,-1);lens.lineTo(-1,-1);lens.lineTo(-1,1-corner);lens.closePath();
   lens.addPath(shape(f.a,f.b,f.shape));
   const plate=z=>{
     const mask=new Path2D();
     mask.addPath(lens,new DOMMatrix([R[0]*size,R[1]*size,R[3]*size,R[4]*size,f.cx-X+z*R[6]*size,f.cy-Y+z*R[7]*size]));
     return mask
   };
   const front=plate(.174),back=plate(-.174);
   g.strokeStyle=dye(1,.57);g.lineWidth=.019*size;g.stroke(back);
   g.lineWidth=max(1,size*.014);
   for(let i=0;i<20;i++){
     g.strokeStyle=dye(1,.23+.43*cos(i*.37)**8);g.stroke(plate(-.174+i*.0174));
   }
   refractPath(front,R[6]*size*.14,R[7]*size*.14,.028,.92);
   const colors=[[0,dye(0,.84)],[.25,dye(0,.53)],[.56,dye(1,.51)],[.86,dye(2,.52)],[1,dye(2,.82)]];
   g.fillStyle=ramp(-size,size,size,-size,colors);
   g.fill(front,'evenodd');
   g.save();g.clip(front,'evenodd');
   g.lineWidth=.04*size;g.strokeStyle='#fff2';g.stroke(front);
   g.lineWidth=.023*size;g.strokeStyle=dye(2,.77);g.stroke(front);
   g.lineWidth=max(1,.011*size);g.strokeStyle='#fff9';g.stroke(front);
   const dx=sin(t*.72)*.43*size;
   g.fillStyle=ramp(-size+dx,-size*.5,size+dx,size*.5,[[0,'#fffa'],[.19,'#fff0'],[.49,'#fff2'],[.52,'#fff4'],[.525,'#fff0'],[1,'#fff2']]);
   g.fillRect(-size*2,-size*2,4*size,4*size);g.restore()
 }
 return {paint,warm(id,en){
   field(id,124);for(const l of typeset(labels[en][id]).letters)solid(l.c)
 },dispose(){sprites.clear()}}
}

export function mountSeta(host,options={}){
 if(!host||host.nodeType!==1)throw new TypeError('An element is required.');
 let canvas=surface(2,2);
 canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none';
 host.append(canvas);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance'});
 let art, accelerated=false;
 function simplified(){
   if(art){art.dispose();art=null}
   const paper=canvas.cloneNode(false);
   canvas.replaceWith(paper);canvas=paper;
   accelerated=false;art=canvasEdition(canvas,host)
 }
 if(gl)try{art=optics(gl,host);accelerated=true}catch(err){console.warn('Seta',err)}
 if(!art)simplified();
 function onLoss(e){
   e.preventDefault();if(!alive||!accelerated)return;
   simplified();dpr=0;fit()
 }
 const original=canvas;
 if(accelerated)original.addEventListener('webglcontextlost',onLoss);
 let w,h,dpr,ink,ready=false,alive=true,visible=true,dirty=true,raf=0,stamp=0,age=0,time=.38,paused=!!options.paused;
 let en=language(options.lang||host.closest('[lang]')?.lang||document.documentElement.lang);
 let p=pageNumber(options.initial??0),lastP=p,velocity=0,transition=null,pending=null;
 let mx=0,my=0,tx=0,ty=0,want=0,hover=0,preloadId=0;
 
 let follow=null,rate=0,slow=0,lowPower=navigator.connection?.saveData===true;
 function request(){
  if(!raf&&ready&&visible&&alive&&!document.hidden&&w>0&&h>0)raf=requestAnimationFrame(loop)
 }
 function repaint(){dirty=true;request()}
 function fit(){
  const width=host.clientWidth,height=host.clientHeight;
  const budget=accelerated?(lowPower?1230000:3000000):1650000;
  const scale=min((window.devicePixelRatio||1)*(accelerated&&!lowPower?1.32:1),lowPower?1.8:2.38,
    sqrt(budget/max(1,width*height)),4096/max(1,width,height));
  const guides=options.guide?.getBoundingClientRect().width || min(width*(width/height<.8?.9:.86),height*1.80);
  if(width===w&&height===h&&scale===dpr&&guides===ink)return;
  ink=guides;
  w=width;h=height;dpr=scale;
  if(!w||!h)return;
  canvas.width=max(1,round(w*dpr));canvas.height=max(1,round(h*dpr));
  repaint()
 }
 function settled(){
  if(typeof options.onSettle==='function')options.onSettle(cycle(round(p)))
 }
 function setPosition(value){
  if(!Number.isFinite(value)||!alive)return;
  transition=pending=follow=null;rate=0;
  if(value!==p){p=value;repaint()}
 }
 // A short critically damped response suppresses the steps in raw touch events.
 // setPosition remains sample-accurate for a host driving its own slider.
 function scrub(value){
  if(!alive||!Number.isFinite(value)||transition?.jump)return;
  if(reduced.matches||paused){setPosition(value);return}
  transition=pending=null;follow=value;repaint()
 }
 function travelTo(end,duration=1220){
  if(!alive||!Number.isFinite(end))return;
  pending=follow=null;
  if(reduced.matches||paused||!duration||abs(end-p)<.00001){
   transition=null;p=lastP=end;velocity=rate=0;repaint();settled();return
  }
  const dir=Math.sign(end-p),length=abs(end-p);
  const initial=clamp(dir*rate*.001*duration,-min(.56,length*1.05),length*2.15);
  transition={from:p,to:end,clock:0,last:performance.now(),duration:max(1,duration),jump:false,initial:dir*initial};
  repaint()
 }
 function goTo(section,duration=1220){
  const i=pageNumber(section);
  if(transition){
   pending=cycle(transition.to)===i?null:[i,duration];
   return
  }
  const base=round(p),dest=base+cycle(i-cycle(base)+2)-2;
  travelTo(dest,duration);
  if(transition&&Number.isInteger(p)&&abs(dest-p)>1)transition.jump=true
 }
 function stepScene(dir){
  if(transition){
   if(transition.jump||Math.sign(transition.to-p)===dir)return;
   const dest=transition.to+dir;
   travelTo(dest,max(270,970*abs(dest-p)));
   return
  }
  travelTo(round(p)+dir)
 }
 function reducedChanged(){
  if(reduced.matches){
   mx=my=tx=ty=hover=want=velocity=rate=0;follow=null;
   if(transition)travelTo(transition.to,0)
  }
  repaint()
 }
 function loop(ms){
  raf=0;if(!alive||!visible||document.hidden||!ready||!w||!h)return;
  const delta=stamp?max(0,ms-stamp):16.67,running=!!transition||follow!==null||lastP!==p;
  const still=reduced.matches||paused;
  if(!dirty&&!running&&delta<(age<1.2||abs(velocity)>.015||abs(tx-mx)+abs(ty-my)+abs(hover-want)>.01?12:29)){
   request();return
  }
  const dt=clamp(delta*.001,.001,.080);
  // Never resize partway through a user gesture. Lower the pixel budget
  // once, at rest, if the renderer repeatedly misses two frame intervals.
  if(!lowPower&&!still&&!running&&accelerated&&age>1.3&&delta<1200){
    slow=delta>51?slow+1:max(0,slow-1);
    if(slow>=10){lowPower=true;fit()}
  }
  stamp=ms;dirty=false;
  if(!still){time+=dt;age+=delta*.001}
  let pairs=null,done=false;
  if(follow!==null){
   const k=52,decay=exp(-k*dt),rest=p-follow,j=rate+k*rest;
   p=follow+(rest+j*dt)*decay;rate=(rate-k*j*dt)*decay;
   if(abs(p-follow)<.00002&&abs(rate)<.002){p=follow;rate=0;follow=null}
  }else if(transition){
   const {from,to,duration,jump,initial}=transition;
   // The transition follows elapsed visible time. Even if the platform
   // throttles RAF, the gesture never stretches over a fixed frame count.
   transition.clock+=max(0,ms-transition.last);transition.last=max(ms,transition.last);
   const f=clamp(transition.clock/duration),q=ease(f);
   const before=p;
   p=mix(from,to,q)+initial*f*(1-f)**4;
   rate=(p-before)/dt;
   if(jump&&f<1){
    const forward=to>from;
    pairs=forward?between(from,to,q):between(to,from,1-q)
   }
   if(f>=1){p=to;rate=0;transition=null;done=true}
  }
  velocity=still?0:mix(velocity,clamp((p-lastP)/dt,-2,2),1-exp(-dt*8));
  lastP=p;
  mx=mix(mx,tx,1-exp(-dt*5));my=mix(my,ty,1-exp(-dt*5));hover=mix(hover,want,1-exp(-dt*4));
  const position=reduced.matches?round(p):p;
  const frame={w,h,ink,dpr,t:time,p:position,...(pairs||phase(position)),velocity,mx,my,hover,en,
   entry:still||options.intro===false?1:step(0,.79,age),compact:w<650||h<520,transparent:!!options.transparent,
   still};
  // Some devices report a lost context one frame before the DOM event.
  // Switch renderers while keeping the same gesture, section and clock.
  if(accelerated&&gl.isContextLost()){simplified();dpr=0;fit()}
  try{art.paint(layout(frame))}
  catch(err){
    if(!accelerated)throw err;
    if(!gl.isContextLost())console.warn('Seta',err);
    simplified();dpr=0;fit();art.paint(frame)
  }
  if(!canvas.hasAttribute('data-ready')){canvas.setAttribute('data-ready','');host.setAttribute('data-drawn','')}
  if(done){
   const next=pending;pending=null;settled();
   if(next&&!transition)goTo(...next)
  }
  if(options.onDraw)options.onDraw(frame);
  if(!still||transition||dirty)request()
 }
 function setPointer(x,y){
  if(reduced.matches||paused||!Number.isFinite(x)||!Number.isFinite(y))return;
  tx=clamp(x,-1,1);ty=clamp(y,-1,1);want=1-step(.18,.58,sqrt(x*x+y*y));repaint()
 }
 function clearPointer(){tx=ty=want=0;repaint()}
 function setPaused(v){
  paused=!!v;
  if(paused&&transition)travelTo(transition.to,0);
  if(paused){age=max(age,1);follow=null;rate=0}
  repaint()
 }
 function setLanguage(v){en=language(v);repaint()}
 function onShow(){if(!document.hidden){stamp=performance.now();if(transition)transition.last=stamp;repaint()}}
 const resize=new ResizeObserver(fit);resize.observe(host);
 if(options.guide)resize.observe(options.guide);
 const visibility=new IntersectionObserver(events=>{visible=events[events.length-1].isIntersecting;if(visible)onShow()});
 visibility.observe(host);

 document.addEventListener('visibilitychange',onShow);
 reduced.addEventListener?.('change',reducedChanged);
 window.addEventListener('resize',fit,{passive:true});
 fit();
 let warmed=0;
 const schedule=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:350}):setTimeout(fn,92);
 function warmup(){
  if(!alive||warmed>=5)return;
  if(transition||follow!==null){preloadId=schedule(warmup);return}
  art.warm(cycle(round(p)+[0,1,-1,2,-2][warmed++]),en);
  if(warmed<5)preloadId=schedule(warmup)
 }
 const loaded=Promise.resolve().then(()=>{
  if(!alive)return;
  ready=true;repaint();preloadId=schedule(warmup)
 });
 function destroy(){
  alive=false;transition=pending=follow=null;cancelAnimationFrame(raf);
  if(window.cancelIdleCallback)cancelIdleCallback(preloadId);else clearTimeout(preloadId);
  resize.disconnect();visibility.disconnect();
  original.removeEventListener('webglcontextlost',onLoss);
  document.removeEventListener('visibilitychange',onShow);
  window.removeEventListener('resize',fit);
  reduced.removeEventListener?.('change',reducedChanged);
  canvas.remove();host.removeAttribute('data-drawn');art.dispose();
  if(accelerated)gl.getExtension('WEBGL_lose_context')?.loseContext()
 }
 return {get position(){return p},get active(){return cycle(round(p))},get moving(){return !!transition||follow!==null},get jumping(){return !!transition?.jump},
  ready:loaded,setPosition,scrub,goTo,next:()=>stepScene(1),previous:()=>stepScene(-1),setPointer,clearPointer,setPaused,setLanguage,destroy,
  settle:(value,duration)=>travelTo(round(value),duration)}
}
/* Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL

-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION AND CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE. */