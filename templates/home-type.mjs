// Ink bounds of the site's Inter outlines at weight 360, optical size 14, in a 1000-unit em.
const letters={
  A:{width:630.63,path:'M0 727.54 265.2 0H362.4L630.63 727.54H542.81L380.96 278.32Q366.73 238.41 348.52 181.36Q330.3 124.31 305.14 38.7H321.55Q296.81 125.16 278.17 183.05Q259.54 240.95 246.58 278.32L88.67 727.54ZM129.36 519.2V445.96H501.27V519.2Z'},
  C:{width:611.39,path:'M319.95 737.3Q227.21 737.3 154.87 691.91Q82.52 646.52 41.26 562.74Q0 478.97 0 364.26Q0 249.06 41.26 165.28Q82.52 81.51 154.87 35.87Q227.21 -9.77 319.95 -9.77Q376.3 -9.77 425.37 7.13Q474.45 24.02 512.89 55.65Q551.33 87.27 576.68 131.1Q602.02 174.94 611.39 228.81H527.93Q520.18 191.21 501.29 161.62Q482.39 132.03 454.64 110.9Q426.89 89.78 392.64 78.74Q358.4 67.71 319.95 67.71Q253.29 67.71 199.12 101.92Q144.95 136.13 113.12 202.23Q81.28 268.33 81.28 364.26Q81.28 459.9 113.33 525.96Q145.38 592.03 199.54 625.93Q253.71 659.83 319.95 659.83Q358.4 659.83 392.64 648.59Q426.89 637.34 454.61 616.39Q482.33 595.44 501.25 565.64Q520.18 535.84 527.93 498.73H611.39Q602.44 552.12 577.1 595.74Q551.76 639.35 513.31 671.19Q474.87 703.03 425.8 720.17Q376.72 737.3 319.95 737.3Z'},
  D:{width:568.1,path:'M222.17 727.54H45.99V653.45H217.09Q307.58 653.45 367.56 618.57Q427.54 583.69 457.39 518.39Q487.24 453.09 487.24 362.17Q487.24 272.23 457.83 207.76Q428.42 143.29 370.72 108.69Q313.02 74.09 227.18 74.09H42.61V0H232.68Q338.35 0 413.23 43.42Q488.12 86.85 528.11 168.08Q568.1 249.32 568.1 362.17Q568.1 476.2 527.67 558.02Q487.24 639.84 409.86 683.69Q332.49 727.54 222.17 727.54ZM83.4 0V727.54H0V0Z'},
  E:{width:441.18,path:'M0 727.54V0H435.94V74.09H83.4V323.76H412.47V397.85H83.4V653.45H441.18V727.54Z'},
  F:{width:433.23,path:'M0 727.54V0H433.23V74.09H83.4V333.92H399.9V408.01H83.4V727.54Z'},
  I:{width:83.4,path:'M83.4 0V727.54H0V0Z'},
  L:{width:423.96,path:'M0 727.54V0H83.53V653.45H423.96V727.54Z'},
  O:{width:639.78,path:'M320.38 737.3Q227.57 737.3 155.22 691.88Q82.88 646.45 41.44 562.65Q0 478.84 0 364.26Q0 249.12 41.47 165.32Q82.94 81.51 155.26 35.87Q227.57 -9.77 320.38 -9.77Q413.12 -9.77 485.22 35.87Q557.32 81.51 598.55 165.32Q639.78 249.12 639.78 364.26Q639.78 478.91 598.55 562.71Q557.32 646.52 485.22 691.91Q413.12 737.3 320.38 737.3ZM320.38 659.83Q387.66 659.83 441.52 625.38Q495.38 590.92 526.94 524.72Q558.5 458.53 558.5 364.26Q558.5 269.08 526.94 202.88Q495.38 136.69 441.52 102.2Q387.66 67.71 320.38 67.71Q252.67 67.71 198.57 102.34Q144.46 136.98 112.87 203.17Q81.28 269.37 81.28 364.26Q81.28 458.46 112.81 524.45Q144.33 590.43 198.44 625.13Q252.54 659.83 320.38 659.83Z'},
  P:{width:487.04,path:'M0 727.54V0H244.33Q326.11 0 379.96 30.52Q433.82 61.03 460.43 112.73Q487.04 164.42 487.04 228.97Q487.04 293.52 460.43 345.6Q433.82 397.69 380.17 428.38Q326.53 459.08 244.76 459.08H65.04V385.42H240.95Q298.11 385.42 334.15 365.06Q370.18 344.69 387.13 309.16Q404.07 273.63 404.07 228.97Q404.07 184.31 387.13 149.17Q370.18 114.03 333.93 93.85Q297.69 73.66 240.1 73.66H83.4V727.54Z'},
  R:{width:516.14,path:'M0 727.54V0H244.33Q326.11 0 379.96 28.63Q433.82 57.26 460.43 107.52Q487.04 157.78 487.04 222.4Q487.04 286.88 460.43 336.23Q433.82 385.58 380.17 413.36Q326.53 441.14 244.76 441.14H46.42V366.63H240.95Q298.11 366.63 333.93 348.98Q369.76 331.32 386.91 298.94Q404.07 266.57 404.07 222.4Q404.07 177.25 386.91 143.99Q369.76 110.74 333.72 92.2Q297.69 73.66 240.1 73.66H83.4V727.54ZM419.66 727.54 243.49 399.45H337.43L516.14 727.54Z'},
  S:{width:518.94,path:'M259.15 740.1Q182.16 740.1 125.41 715.01Q68.65 689.91 36.46 644.84Q4.26 599.77 0 539.71H85.51Q89.35 581.58 113.54 609.42Q137.73 637.27 176.06 651.16Q214.39 665.04 259.15 665.04Q310.29 665.04 350.6 648.18Q390.92 631.32 414.29 600.72Q437.66 570.12 437.66 529.85Q437.66 494.17 418.25 471.19Q398.83 448.21 365.62 432.88Q332.42 417.54 290.69 405.83L203.58 380.86Q115.95 355.7 67.97 309.57Q19.99 263.44 19.99 192.41Q19.99 131.93 52.51 86.28Q85.03 40.62 140.62 15.36Q196.22 -9.9 265.43 -9.9Q335.97 -9.9 390.07 15.43Q444.17 40.76 475.6 84.39Q507.03 128.03 509.18 183.33H427.47Q421.26 127.31 375.85 95.75Q330.44 64.19 262.89 64.19Q214.91 64.19 178.37 80.35Q141.83 96.52 121.55 124.56Q101.27 152.6 101.27 188.61Q101.27 226.5 124 250.54Q146.74 274.58 179.44 288.75Q212.14 302.93 241.89 311.43L316.01 332.16Q347.66 340.89 382.93 355.14Q418.2 369.4 449.12 392.07Q480.04 414.75 499.49 448.68Q518.94 482.62 518.94 531.12Q518.94 590.3 488.2 637.7Q457.45 685.09 399.31 712.6Q341.18 740.1 259.15 740.1Z'},
  T:{width:541.99,path:'M0 74.09V0H541.99V74.09H313.12V727.54H229.72V74.09Z'},
  U:{width:562.37,path:'M281.61 739.13Q197.23 739.13 133.67 705.47Q70.12 671.81 35.06 613.28Q0 554.75 0 480.18V0H83.4V473.83Q83.4 528.09 107.66 570.49Q131.93 612.89 176.4 637.27Q220.86 661.66 281.61 661.66Q342.41 661.66 386.64 637.27Q430.86 612.89 454.92 570.49Q478.97 528.09 478.97 473.83V0H562.37V480.18Q562.37 554.75 527.34 613.28Q492.32 671.81 429.18 705.47Q366.05 739.13 281.61 739.13Z'},
  V:{width:630.63,path:'M268.23 727.54 0 0H87.82L249.25 449.22Q262.63 486.59 281.69 545.54Q300.75 604.49 325.49 688.41H308.66Q333.4 602.38 352.24 544.49Q371.09 486.59 384.05 449.22L541.96 0H630.63L365 727.54Z'}
};

export function homeTypeDefs() {
  const paths=Object.entries(letters).map(([key,{path}])=>'<path id="home-letter-'+key+'" d="'+path+'"/>').join('');
  return `<svg class="home-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${paths}
    <linearGradient id="home-silver" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="740"><stop stop-color="#f2eee7"/><stop offset=".49" stop-color="#e7e1d8"/><stop offset=".77" stop-color="#c1bcb4"/><stop offset="1" stop-color="#98928c"/></linearGradient>
    <linearGradient id="home-amber" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="740"><stop stop-color="#fff3db"/><stop offset=".32" stop-color="#ffdfae"/><stop offset=".57" stop-color="#ffbd83"/><stop offset=".78" stop-color="#fa9b68"/><stop offset="1" stop-color="#e6744d"/></linearGradient>
    <pattern id="home-crystal" patternUnits="userSpaceOnUse" width="510" height="510"><image href="/navigation/type-facets.svg" width="510" height="510"/></pattern>
    <filter id="home-type-bloom" x="-14%" y="-45%" width="128%" height="190%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="17"/></filter>
  </defs></svg>`;
}

export function homeTitle({title,slug}) {
  const glyphs=Array.from(title,c=>({c,...letters[c]}));
  const width=5400, guard=60, total=glyphs.reduce((sum,g)=>sum+g.width,0);
  const gap=(width-2*guard-total)/(glyphs.length-1);
  let x=guard;
  const line=glyphs.map(g=>{
    const at=x;x+=g.width+gap;
    return `<use data-ink-letter="${g.c}" data-width="${g.width}" href="#home-letter-${g.c}" x="${at.toFixed(2)}"/>`;
  }).join('');
  const word='home-word-'+slug, lens='home-lens-'+slug, mask='home-mask-'+slug;
  return `<h2 class="mm-type home-type" aria-hidden="true"><span class="mm-sr">${title}</span>
    <svg class="home-type-art" viewBox="0 -54 ${width} 838" aria-hidden="true" focusable="false">
      <defs><radialGradient id="${lens}" data-type-lens gradientUnits="userSpaceOnUse" cx="2300" cy="390" r="1410"><stop stop-color="white"/><stop offset=".39" stop-color="white" stop-opacity=".95"/><stop offset=".68" stop-color="white" stop-opacity=".43"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="${mask}" maskUnits="userSpaceOnUse" x="-200" y="-180" width="18000" height="1130"><rect x="-200" y="-180" width="18000" height="1130" fill="url(#${lens})"/></mask></defs>
      <g class="home-type-base" fill="url(#home-silver)"><g id="${word}">${line}</g></g>
      <g class="home-type-light" mask="url(#${mask})">
        <use href="#${word}" fill="none" stroke="#ff8153" stroke-width="23" opacity=".92" filter="url(#home-type-bloom)"/>
        <use href="#${word}" fill="url(#home-amber)" stroke="#ffbc91" stroke-width="6" stroke-linejoin="round" paint-order="stroke fill"/>
        <use href="#${word}" fill="url(#home-crystal)" opacity=".55"/>
      </g>
    </svg></h2>`;
}
