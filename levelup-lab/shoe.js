// Matched to the indexed OFF upper. The 57-edge underside loop is
// triangulated once offline, using the existing seam in reverse winding.
// Append 55 triangles to the same draw. No extra vertices or textures.
const lining=[1322,1320,1348,1348,1320,1321,1348,1321,1351,1348,1351,1350,1351,1321,1353,1353,1321,1329,1353,1329,1223,1353,1223,1361,1353,1361,1356,1361,1223,1220,1361,1220,1196,1361,1196,1198,1196,1220,1219,1196,1219,1194,1194,1219,1212,1194,1212,1189,1189,1212,1210,1189,1210,1147,1189,1147,1185,1185,1147,1153,1185,1153,1155,1185,1155,1158,1185,1158,1181,1181,1158,1162,1181,1162,1179,1179,1162,1168,1179,1168,1176,1176,1168,1171,1168,1162,1165,1147,1210,1142,1142,1210,1208,1142,1208,1140,1140,1208,1206,1140,1206,1136,1136,1206,1128,1136,1128,1130,1136,1130,1134,1130,1128,1124,1130,1124,1127,1124,1128,1126,1220,1223,1221,1223,1329,1239,1223,1239,1226,1226,1239,1233,1239,1329,1334,1239,1334,1251,1239,1251,1250,1251,1334,1338,1251,1338,1252,1338,1334,1337,1334,1329,1330,1334,1330,1332,1329,1321,1326,1326,1321,1323,1321,1320,1319]
function bindTongue(g){
 const index=g.index.array
 if(index.length!==50247||g.attributes.position.count!==9457)return
 const joined=new Uint16Array(index.length+lining.length)
 joined.set(index);joined.set(lining,index.length)
 g.setIndex(new g.index.constructor(joined,1))
 // Sample the padded heel lining on the inside of the tongue too.
 // Keep the outside, rolled edge and logo islands on their original atlas.
 const {uv,position:p}=g.attributes
 for(const i of [655,656,657,658,659,660,661,662,663,664,665,666,674,675,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,707,708,709,710,711,712,713,714,715,717,718,719,720,722,723,724,725,727,728,729,730,732,733,734,735,737,738,739,740,742,743,744,745,747,748,749,750,752,753,754,755,757,758,759,760,762,763,764,765,767,768,769,770,772,773,774,775,776,777,778,779,780,781,782,783,784,785,786,787,788,789,790,791,792,793,794,795,796,797,798,799,800,801,802,803,804,805,806,807,808,809,810,811,812,831,835,836,840,841,845,849,853,856,858,859,860,861,1029,1041,1042,1049,1050,1051,1052,1053,1054,1055,1056,1057,1058,1059,1060,1061,1062,1063,1064,1065,1066,1072,1127,1130,1134,1136,1140,1142,1147,1153,1155,1158,1162,1165,1168,1185,1189,1194,1196,1197,1198,1199,1207,1208,1210,1212,1213,1214,1215,1216,1217,1218,1219,1220,1221,1222,1223,1224,1225,1226,1227,1228,1229,1231,1233,1236,1244,1246,1248,1249,1250,1251,1252,1253,1254,1255,1256,1257,1258,1259,1260,1261,1262,1263,1264,1265,1266,1267,1268,1269,1270,1271,1272,1273,1274,1275,1276,1277,1278,1279,1280,1281,1282,1283,1284,1285,1286,1287,1288,1289,1290,1291,1292,1293,1294,1295,1296,1297,1298,1299,1300,1301,1302,1303,1304,1305,1306,1307,1308,1309,1310,1311,1312,1313,1314,1315,1316,1317,1318,1319,1320,1321,1322,1323,1324,1325,1326,1327,1328,1329,1330,1331,1332,1333,1334,1335,1336,1337,1338,1339,1340,1341,1342,1343,1344,1345,1346,1347,1348,1349,1350,1351,1352,1353,1354,1355,1356,1357,1358,1359,1360,1361,1362,1363]){
   uv.setXY(i,.755+(p.getZ(i)+.08)*.012,.874+(p.getY(i)-2.5)*.021)
 }
 uv.needsUpdate=true
}
// UVs and batches are baked into the GLB and shared with packaging.
export function trimShoe(o,rubber){
    const m=o.material,k=m.name.split('_')[0]
    if(!['UPPER','SOLE','LOGOSX'].includes(k))return false
    // Replace just the gum rubber on the sole. The stitched edge, grain,
    // normal map, coloured uppers and the metallic emblems keep their detail.
    if(k==='UPPER')bindTongue(o.geometry)
    if(k==='SOLE'){
     m.onBeforeCompile=shader=>{
      shader.uniforms.uRubber=rubber
      shader.fragmentShader='uniform float uRubber;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec3 albedo=diffuseColor.rgb;
       float gum=smoothstep(.04,.23,(albedo.r-albedo.b)/max(.028,albedo.r));
       float grain=dot(albedo,vec3(.3,.56,.14));
       vec3 finish=uRubber>0.0?vec3(.69,.69,.685)*clamp(.65+grain,.57,1.27):
                                 vec3(.022,.022,.024)*clamp(.53+grain*1.6,.36,1.7);
       diffuseColor.rgb=mix(albedo,finish,gum*abs(uRubber));
      `)
     }
    }
    m.roughness=k==='SOLE'?.77:k.startsWith('LOGO')?.39:.67
    m.metalness=k.startsWith('LOGO')?.15:.02
    return true
}

