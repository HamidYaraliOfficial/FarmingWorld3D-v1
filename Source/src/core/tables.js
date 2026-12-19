// Game content tables (bilingual). Prices in in-game dollars ($).
export const AREA_HA=0.04;           // one plot = 400 m²
export const TOOLS={hoe:{fa:'کلنگ‌بیل (بیلچه)',en:'Hoe',task:'till',energy:8},pick:{fa:'کلنگ',en:'Pickaxe',task:'clear',energy:10},shovel:{fa:'بیل',en:'Shovel',task:'level',energy:9},can:{fa:'آب‌پاش',en:'Watering can',task:'water',energy:2},
 hand:{fa:'کاشت دستی',en:'Hand seeding',task:'sow',energy:4},spread:{fa:'کود دستی',en:'Hand fertilizing',task:'fert',energy:3},spray:{fa:'سمپاش دستی',en:'Hand sprayer',task:'spray',energy:3},weed:{fa:'وجین دستی',en:'Hand weeding',task:'weed',energy:4},
 prune:{fa:'قیچی هرس',en:'Pruning shears',task:'prune',energy:5},graft:{fa:'پیوند',en:'Grafting knife',task:'graft',energy:6},harvest:{fa:'برداشت',en:'Harvest',task:'harvest',energy:5},inspect:{fa:'بازرسی',en:'Inspect',task:'inspect',energy:0}};
// machines: width = plots per pass in a row; fuel L/plot; wear = % condition per plot
export const MACHINES={
 tractor:{fa:'تراکتور',en:'Tractor',price:18000,kw:75,speed:'20 km/h',fuel:0,wear:0,cap:'—',maint:6,lim:{fa:'لازم برای تمام ادوات',en:'Required for all implements'}},
 plow:{fa:'گاوآهن',en:'Moldboard plow',price:2500,task:'till',width:3,fuel:1.2,wear:.4,needs:'tractor',maint:1,lim:{fa:'خاک‌ورزی عمیق',en:'Deep tillage'}},
 disc:{fa:'دیسک',en:'Disc harrow',price:2200,task:'till',width:3,fuel:.9,wear:.35,needs:'tractor',maint:1,lim:{fa:'خردکردن کلوخه',en:'Breaks clods'}},
 cultivator:{fa:'کولتیواتور',en:'Cultivator',price:2000,task:'till',width:2,fuel:.7,wear:.3,needs:'tractor',maint:1,also:'weed',lim:{fa:'خاک‌ورزی و وجین',en:'Tills and weeds'}},
 leveler:{fa:'تسطیح‌کننده',en:'Land leveler',price:2600,task:'level',width:3,fuel:1,wear:.3,needs:'tractor',maint:1,lim:{fa:'تسطیح لیزری ساده',en:'Basic levelling'}},
 seeder:{fa:'دستگاه بذرکار',en:'Seed drill',price:3200,task:'sow',width:3,fuel:.6,wear:.3,needs:'tractor',maint:1,lim:{fa:'بذر ریز و غلات',en:'Seeds only (not saplings)'},only:['seed']},
 transplanter:{fa:'دستگاه نشاکار',en:'Transplanter',price:3600,task:'sow',width:2,fuel:.8,wear:.35,needs:'tractor',maint:1,lim:{fa:'نشا و نهال کوچک',en:'Transplants & small saplings'},only:['transplant','sapling','cutting','tuber','bulb']},
 spreader:{fa:'کودپاش',en:'Fertilizer spreader',price:1800,task:'fert',width:3,fuel:.5,wear:.2,needs:'tractor',maint:1,lim:{fa:'کود دانه‌ای',en:'Granular fertilizer'}},
 sprayer:{fa:'سمپاش',en:'Boom sprayer',price:2400,task:'spray',width:3,fuel:.5,wear:.2,needs:'tractor',maint:1,lim:{fa:'سم و علف‌کش',en:'Pesticides & herbicide'}},
 combine:{fa:'کمباین',en:'Combine harvester',price:42000,task:'harvest',tool:'combine',width:3,fuel:3,wear:.6,maint:14,kw:190,speed:'6 km/h',lim:{fa:'غلات، حبوبات، دانه روغنی',en:'Grain, pulses, oilseeds'}},
 mower:{fa:'دروگر',en:'Mower-conditioner',price:3500,task:'harvest',tool:'mower',width:3,fuel:.8,wear:.3,needs:'tractor',maint:1,lim:{fa:'علوفه و الیاف',en:'Forage and fibre crops'}},
 fruitpicker:{fa:'دستگاه برداشت میوه',en:'Fruit harvester',price:12000,task:'harvest',tool:'fruit',width:2,fuel:1.6,wear:.4,needs:'tractor',maint:3,lim:{fa:'درختان میوه و نخل',en:'Orchard & palm fruit'}},
 rootpicker:{fa:'دستگاه برداشت ریشه',en:'Root harvester',price:9000,task:'harvest',tool:'root',width:2,fuel:1.4,wear:.4,needs:'tractor',maint:2,lim:{fa:'ریشه و پیاز',en:'Roots and bulbs'}},
 tuberpicker:{fa:'دستگاه برداشت غده',en:'Tuber harvester',price:9000,task:'harvest',tool:'tuber',width:2,fuel:1.4,wear:.4,needs:'tractor',maint:2,lim:{fa:'غده‌ها',en:'Tubers'}},
 shaker:{fa:'تکان‌دهندهٔ درخت',en:'Tree shaker',price:15000,task:'harvest',tool:'shaker',width:2,fuel:1.8,wear:.5,needs:'tractor',maint:3,lim:{fa:'خشکبار و مغزدارها',en:'Nuts'}},
 trailer:{fa:'تریلی',en:'Trailer',price:2800,task:null,fuel:0,wear:0,needs:'tractor',maint:1,lim:{fa:'ظرفیت حمل ۴ تن؛ کاهش هزینهٔ حمل ۲۰٪',en:'Hauls 4 t; −20% transport cost'}},
 pump:{fa:'پمپ آب',en:'Water pump',price:1200,task:null,fuel:0,wear:0,maint:1,lim:{fa:'لازم برای آبیاری قطره‌ای و بارانی',en:'Needed for drip & sprinkler'}}
};
export const HARVEST_HAND={hand:1,shears:1,combine:.7,mower:.7,fruit:.85,root:.8,tuber:.8,shaker:.7};
export const FERT={
 manure:{fa:'کود دامی',en:'Farmyard manure',price:.08,N:.5,P:.25,K:.5,om:.8,ph:0,unit:'kg'},compost:{fa:'کمپوست',en:'Compost',price:.1,N:1,P:.5,K:.8,om:1.2,ph:0,unit:'kg'},vermi:{fa:'ورمی‌کمپوست',en:'Vermicompost',price:.25,N:1.8,P:1,K:1.4,om:1,ph:0,unit:'kg'},
 urea:{fa:'اوره (N)',en:'Urea (N)',price:.45,N:46,P:0,K:0,om:0,ph:-.02,unit:'kg'},tsp:{fa:'سوپرفسفات (P)',en:'Superphosphate (P)',price:.9,N:0,P:46,K:0,om:0,ph:0,unit:'kg'},potash:{fa:'سولفات پتاسیم (K)',en:'Potassium sulfate (K)',price:.7,N:0,P:0,K:50,om:0,ph:0,unit:'kg'},
 npk:{fa:'کود ترکیبی NPK',en:'NPK compound',price:.8,N:20,P:20,K:20,om:0,ph:-.01,unit:'kg'},micro:{fa:'ریزمغذی‌ها',en:'Micronutrient mix',price:3,N:0,P:0,K:0,om:0,ph:0,micro:1,unit:'kg'},
 soluble:{fa:'کود محلول (آبیاری)',en:'Soluble fertigation mix',price:1.4,N:20,P:10,K:30,om:0,ph:0,unit:'kg'},gh:{fa:'کود ویژهٔ گلخانه',en:'Greenhouse special',price:2.2,N:15,P:15,K:25,om:0,ph:0,micro:1,unit:'kg'},
 lime:{fa:'آهک (کاهش اسیدیته)',en:'Lime (raises pH)',price:.12,N:0,P:0,K:0,om:0,ph:.25,unit:'kg',amend:1},sulfur:{fa:'گوگرد (کاهش pH)',en:'Sulfur (lowers pH)',price:.35,N:0,P:0,K:0,om:0,ph:-.3,unit:'kg',amend:1},gypsum:{fa:'گچ کشاورزی (کاهش شوری/سدیم)',en:'Gypsum (reduces salinity)',price:.15,N:0,P:0,K:0,om:0,ph:-.05,ec:-.5,unit:'kg',amend:1}
};
export const DOSE_KG=4; // kg per application per plot
export const SPRAYS={bioins:{fa:'حشره‌کش زیستی (نیم/Bt)',en:'Bio-insecticide (neem/Bt)',price:.8,cat:'bio',eff:.6},insect:{fa:'حشره‌کش شیمیایی',en:'Chemical insecticide',price:1.5,cat:'insecticide',eff:.9},mite:{fa:'کنه‌کش',en:'Miticide',price:2,cat:'miticide',eff:.9},fung:{fa:'قارچ‌کش',en:'Fungicide',price:1.5,cat:'fungicide',eff:.85},bact:{fa:'ضدباکتری مسی',en:'Copper bactericide',price:1.2,cat:'bactericide',eff:.8},nema:{fa:'نماتدکش',en:'Nematicide',price:4,cat:'nematicide',eff:.85},herb:{fa:'علف‌کش',en:'Herbicide',price:1,cat:'herbicide',eff:.9}};
export const IRRIG={none:{fa:'بدون سیستم',en:'None',price:0,eff:0,pump:0},flood:{fa:'غرقابی',en:'Flood',price:40,eff:.5,pump:0,mm:40},strip:{fa:'نواری',en:'Strip/furrow',price:55,eff:.6,pump:0,mm:30},sprinkler:{fa:'بارانی',en:'Sprinkler',price:120,eff:.75,pump:1,mm:20},drip:{fa:'قطره‌ای',en:'Drip',price:180,eff:.9,pump:1,mm:12},subsurface:{fa:'زیرسطحی',en:'Subsurface drip',price:260,eff:.95,pump:1,mm:10},smart:{fa:'آبیاری هوشمند',en:'Smart (sensor)',price:400,eff:.95,pump:1,mm:8}};
export const IRRIG_ORDER=['none','flood','strip','sprinkler','drip','subsurface','smart'];
export const GH=[{fa:'—',en:'None',price:0,ctrl:0,run:0,bonus:1},{fa:'گلخانهٔ کوچک',en:'Small greenhouse',price:600,ctrl:.2,run:1,bonus:1},{fa:'گلخانهٔ خانگی',en:'Home greenhouse',price:1500,ctrl:.35,run:2,bonus:1.03},{fa:'گلخانهٔ تجاری',en:'Commercial greenhouse',price:3500,ctrl:.5,run:4,bonus:1.06},
 {fa:'گلخانهٔ صنعتی',en:'Industrial greenhouse',price:8000,ctrl:.7,run:8,bonus:1.1,auto:1},{fa:'گلخانهٔ هوشمند',en:'Smart greenhouse',price:14000,ctrl:.85,run:12,bonus:1.14,auto:1,fert:1},{fa:'گلخانهٔ هیدروپونیک',en:'Hydroponic greenhouse',price:22000,ctrl:.9,run:16,bonus:1.2,auto:1,fert:1,hydro:1}];
export const ANIMALS={
 cow:{fa:'گاو',en:'Cow',price:1400,house:'barn',feed:12,prod:'milk',q:18,every:1,pr:.5,manure:20,meat:240,mpr:2.2,maturity:540,preg:280},
 sheep:{fa:'گوسفند',en:'Sheep',price:220,house:'barn',feed:2.5,prod:'wool',q:3,every:180,pr:3,manure:2,meat:30,mpr:7,maturity:300,preg:150},
 goat:{fa:'بز',en:'Goat',price:260,house:'barn',feed:2.5,prod:'milk',q:3,every:1,pr:.7,manure:2,meat:25,mpr:7,maturity:300,preg:150},
 chicken:{fa:'مرغ',en:'Chicken',price:9,house:'coop',feed:.12,prod:'egg',q:.06,every:1,pr:3,manure:.1,meat:1.5,mpr:4,maturity:140,preg:21},
 duck:{fa:'اردک',en:'Duck',price:12,house:'coop',feed:.15,prod:'egg',q:.07,every:1,pr:3.2,manure:.12,meat:2,mpr:4.5,maturity:150,preg:28},
 turkey:{fa:'بوقلمون',en:'Turkey',price:35,house:'coop',feed:.3,prod:'egg',q:.05,every:2,pr:4,manure:.2,meat:8,mpr:5,maturity:200,preg:28},
 rabbit:{fa:'خرگوش',en:'Rabbit',price:18,house:'hutch',feed:.15,prod:'meat',q:0,every:1,pr:0,manure:.1,meat:2.5,mpr:6,maturity:120,preg:31},
 bee:{fa:'کندوی زنبور عسل',en:'Beehive',price:180,house:'apiary',feed:0,prod:'honey',q:25,every:360,pr:9,manure:0,meat:0,mpr:0,maturity:30,preg:0},
 fish:{fa:'ماهی (حوض)',en:'Fish (pond)',price:6,house:'pond',feed:.05,prod:'fish',q:1.2,every:180,pr:5,manure:0,meat:1.2,mpr:5,maturity:90,preg:60}
};
export const BUILDINGS={barn:{fa:'گاوداری/آغل',en:'Barn',price:3000,cap:10},coop:{fa:'مرغداری',en:'Poultry coop',price:900,cap:40},hutch:{fa:'قفس خرگوش',en:'Rabbit hutch',price:500,cap:30},apiary:{fa:'زنبورستان',en:'Apiary',price:400,cap:12},pond:{fa:'استخر پرورش ماهی',en:'Fish pond',price:1500,cap:200},
 mill:{fa:'کارخانهٔ آرد',en:'Flour mill',price:9000,cap:400},paste:{fa:'کارخانهٔ رب گوجه',en:'Tomato paste plant',price:11000,cap:400},oilpress:{fa:'کارخانهٔ روغن‌کشی',en:'Oil press',price:10000,cap:300},dairy:{fa:'کارخانهٔ لبنیات',en:'Dairy',price:12000,cap:300},
 juice:{fa:'کارخانهٔ آب‌میوه',en:'Juice plant',price:9500,cap:400},dryer:{fa:'کارخانهٔ خشک‌کردن میوه',en:'Fruit dryer',price:8000,cap:300},pack:{fa:'کارخانهٔ بسته‌بندی سبزیجات',en:'Vegetable packhouse',price:6500,cap:500},cannery:{fa:'کارخانهٔ کنسرو',en:'Cannery',price:12000,cap:300},compostp:{fa:'کارخانهٔ کمپوست',en:'Compost plant',price:5000,cap:500},
 cold:{fa:'سردخانه',en:'Cold store',price:7000,cap:5000},lab:{fa:'آزمایشگاه',en:'Laboratory',price:0,cap:0}};
// recipes: building -> [{id,in:{match},ratio,out,price}] match is a predicate id on crop group/key
export const RECIPES=[
 {id:'flour',b:'mill',fa:'آرد',en:'Flour',in:'grain',ratio:1.3,price:.85},
 {id:'paste',b:'paste',fa:'رب گوجه‌فرنگی',en:'Tomato paste',in:'tomato',ratio:5,price:2.6},
 {id:'oil',b:'oilpress',fa:'روغن خوراکی',en:'Edible oil',in:'oilseed',ratio:3,price:2.2},
 {id:'cheese',b:'dairy',fa:'پنیر',en:'Cheese',in:'milk',ratio:8,price:7.5},
 {id:'yogurt',b:'dairy',fa:'ماست',en:'Yogurt',in:'milk',ratio:1.05,price:.9},
 {id:'juice',b:'juice',fa:'آب‌میوه',en:'Fruit juice',in:'fruit',ratio:2,price:1.1},
 {id:'dried',b:'dryer',fa:'میوهٔ خشک',en:'Dried fruit',in:'fruit',ratio:5,price:4.2},
 {id:'vegpack',b:'pack',fa:'سبزی بسته‌بندی',en:'Packed vegetables',in:'veg',ratio:1,price:null,mult:1.35},
 {id:'canned',b:'cannery',fa:'کنسرو',en:'Canned goods',in:'veg+fruit',ratio:1.3,price:1.9},
 {id:'compostp',b:'compostp',fa:'کمپوست صنعتی',en:'Industrial compost',in:'manure',ratio:2,price:.12,fert:'compost'}
];
export const LEVELS=[{fa:'کشاورز تازه‌کار',en:'Novice farmer',xp:0},{fa:'کشاورز مبتدی',en:'Beginner farmer',xp:150},{fa:'کشاورز ماهر',en:'Skilled farmer',xp:450},{fa:'باغدار',en:'Orchardist',xp:1000},{fa:'مدیر گلخانه',en:'Greenhouse manager',xp:1900},
 {fa:'مدیر مزرعه',en:'Farm manager',xp:3200},{fa:'کشاورز صنعتی',en:'Industrial farmer',xp:5200},{fa:'تاجر محصولات کشاورزی',en:'Agri-trader',xp:8000},{fa:'مدیر مجموعهٔ کشاورزی',en:'Agri-group director',xp:12000},{fa:'مالک امپراتوری کشاورزی',en:'Farming emperor',xp:18000}];
// missions: ev = state event counter name, n = target
export const MISSIONS=[
 {id:'m1',fa:'اولین بذر را بکار',en:'Plant your first seed',ev:'sown',n:1,money:100,xp:20},{id:'m2',fa:'اولین برداشت',en:'Make your first harvest',ev:'harvested',n:1,money:150,xp:30},
 {id:'m3',fa:'اصلاح خاک (کود یا آهک بده)',en:'Improve soil (fertilize or lime)',ev:'amended',n:3,money:120,xp:30},{id:'m4',fa:'خرید تراکتور',en:'Buy a tractor',ev:'tractor',n:1,money:300,xp:60},
 {id:'m5',fa:'ساخت باغ: ۴ درخت میوه بکار',en:'Build an orchard: plant 4 tree plots',ev:'trees',n:4,money:400,xp:80},{id:'m6',fa:'ساخت گلخانه',en:'Build a greenhouse',ev:'greenhouse',n:1,money:500,xp:90},
 {id:'m7',fa:'مدیریت بیماری (آفت/بیماری را درمان کن)',en:'Manage disease (treat a pest or disease)',ev:'treated',n:3,money:200,xp:50},{id:'m8',fa:'افزایش کیفیت: محصول با کیفیت ≥ ۸۵٪ برداشت کن',en:'Quality: harvest at ≥85% quality',ev:'hq',n:1,money:250,xp:60},
 {id:'m9',fa:'خرید زمین جدید (۴ قطعه)',en:'Buy new land (4 plots)',ev:'landbought',n:4,money:300,xp:60},{id:'m10',fa:'استخدام کارگر',en:'Hire a worker',ev:'hired',n:1,money:200,xp:40},
 {id:'m11',fa:'احداث کارخانه',en:'Build a factory',ev:'factory',n:1,money:800,xp:120},{id:'m12',fa:'تأسیس چند مزرعه (۳ منطقه)',en:'Establish farms in 3 regions',ev:'regions',n:3,money:1500,xp:200}
];
export const WORKER={wage:14,roles:['water','harvest','fert','care']};
