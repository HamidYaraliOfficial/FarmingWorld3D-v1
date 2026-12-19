// ARMANIA — 15 fictional climate regions. Values are game-model approximations.
// T = mean air temp per season [spring,summer,autumn,winter] °C; rain = mm per 90-day season.
const R=(id,fa,en,T,dT,rain,hum,sun,alt,soil,ph,ec,wind,frost,drought,water,land,wprice,wage,dem,vis,pos)=>({id,fa,en,T,dT,rain,hum,sun,alt,soil,ph,ec,wind,frost,drought,water,land,wprice,wage,dem,vis,pos});
export const REGIONS=[
R('mediterranean','مدیترانه‌ای (ساحل زیتون)','Mediterranean (Olive Coast)',[16,27,19,10],10,[130,15,160,220],60,.9,80,'calcareous',7.6,1.2,.4,.1,.5,'well',420,.40,18,1.05,{g:'#8d9a55',sky:'#8ec9ee',fog:'#cfe4ef',tree:'olive',rock:1,hills:3},[.40,.62]),
R('plain','دشت حاصلخیز (گندم‌زار بزرگ)','Fertile Plain (Great Wheatfield)',[13,24,14,3],11,[150,110,130,120],65,.75,200,'loam',6.9,.8,.35,.35,.2,'river',520,.30,16,1.0,{g:'#7aa84a',sky:'#8fcff0',fog:'#d6e8ee',tree:'broad',rock:0,hills:1},[.50,.50]),
R('mountain','کوهستان سرد (قله‌های شمال)','Mountain Highlands',[7,16,8,-4],14,[200,140,190,260],60,.7,1800,'loam',6.3,.5,.55,.75,.2,'spring',250,.35,17,.95,{g:'#6c8f4c',sky:'#9ccbe8',fog:'#dbe6ec',tree:'conifer',rock:3,hills:6,snow:1},[.48,.20]),
R('tropical','گرمسیری (جزایر بارانی)','Tropical Lowlands',[27,28,27,26],7,[450,500,400,300],85,.65,40,'acidic',5.6,.4,.3,0,.1,'rain',380,.20,12,1.1,{g:'#3f9a3c',sky:'#7cc6e8',fog:'#cfe9e3',tree:'palm',rock:0,hills:2},[.78,.80]),
R('semiarid','نیمه‌خشک (دشت غبارآلود)','Semi-arid Steppe',[17,31,19,6],16,[70,15,60,90],38,.85,600,'alkaline',7.9,3.0,.5,.3,.7,'well',180,.70,13,.9,{g:'#b3a063',sky:'#a5d3ee',fog:'#e6dcc2',tree:'none',rock:2,hills:2},[.70,.58]),
R('coastal','ساحلی (بندر نمک)','Coastal Dunes',[17,26,20,12],6,[140,60,190,240],75,.8,5,'sand',7.4,2.8,.7,.05,.3,'well',450,.45,15,1.05,{g:'#c9bb7e',sky:'#86cdf0',fog:'#d9eaf0',tree:'palm',rock:1,hills:0,water:1},[.22,.72]),
R('valley','دره رودخانه (آبرفت زرین)','River Valley',[15,26,16,6],12,[140,80,130,150],62,.8,350,'alluvial',7.0,.9,.25,.25,.15,'river',560,.30,16,1.1,{g:'#6fae4f',sky:'#8fd0f0',fog:'#d2e8e6',tree:'broad',rock:1,hills:3,water:1},[.35,.45]),
R('plateau','فلات مرتفع (باد و آفتاب)','High Plateau',[10,22,11,-1],20,[110,50,90,100],40,.9,1500,'loam',7.3,1.5,.6,.6,.45,'well',230,.40,14,.9,{g:'#a7a266',sky:'#9ad0ee',fog:'#e2e2d2',tree:'none',rock:3,hills:4},[.58,.34]),
R('forest','جنگلی (سایه‌بان سبز)','Forest Belt',[12,21,13,4],8,[250,180,280,320],80,.55,600,'organic',5.9,.3,.3,.3,.05,'rain',340,.25,15,.95,{g:'#4f7f3a',sky:'#8cc3e0',fog:'#c9ded6',tree:'conifer',rock:1,hills:3},[.30,.28]),
R('cold','سردسیر (سرزمین یخ)','Cold Country',[3,13,4,-9],11,[120,150,130,140],70,.6,1100,'silt',6.2,.6,.5,.9,.3,'spring',160,.40,13,.9,{g:'#8a9f78',sky:'#a8cde4',fog:'#e1ebf0',tree:'conifer',rock:2,hills:4,snow:1},[.62,.14]),
R('swamp','باتلاقی (نیزار مه‌آلود)','Marshland',[15,26,17,8],6,[260,300,280,260],90,.5,10,'organic',5.5,.6,.15,.15,.05,'abundant',170,.10,12,.85,{g:'#5b7a46',sky:'#9fc3d0',fog:'#c5d3cf',tree:'broad',rock:0,hills:0,water:1},[.18,.50]),
R('volcanic','آتشفشانی (خاک سیاه)','Volcanic Slopes',[15,25,16,7],12,[180,90,200,220],65,.75,700,'volcanic',6.5,.7,.5,.2,.25,'spring',480,.45,17,1.15,{g:'#4d6b3c',sky:'#8fc3e6',fog:'#cdd8da',tree:'broad',rock:3,hills:5,vol:1},[.84,.38]),
R('windy','دشت بادخیز (توربین‌های سفید)','Windy Prairie',[11,23,12,0],15,[90,50,70,80],50,.8,800,'silt',7.5,1.1,.95,.5,.5,'well',210,.35,14,.95,{g:'#9fb15d',sky:'#9fd0f2',fog:'#e4ecde',tree:'none',rock:0,hills:1,wind:1},[.60,.72]),
R('desert','بیابانی (واحهٔ طلایی)','Golden Desert Oasis',[26,38,27,13],22,[15,3,12,25],20,.98,100,'sand',8.1,4.5,.5,.05,.95,'oasis',160,.80,14,.85,{g:'#d8bd7a',sky:'#9ad3f0',fog:'#f0e2c0',tree:'cactus',rock:2,hills:3},[.82,.60]),
R('temperate','معتدل و بارانی (باغ‌های سبز)','Temperate Rainland',[12,21,13,5],8,[220,180,240,280],78,.6,150,'loam',6.5,.5,.3,.3,.1,'rain',540,.30,17,1.05,{g:'#5f9a46',sky:'#93c9e6',fog:'#d3e3e3',tree:'broad',rock:0,hills:2},[.42,.80])
];
export const REGION_BY_ID=Object.fromEntries(REGIONS.map(r=>[r.id,r]));
export const SEASON_FA=['بهار','تابستان','پاییز','زمستان'];
export const SEASON_EN=['Spring','Summer','Autumn','Winter'];
