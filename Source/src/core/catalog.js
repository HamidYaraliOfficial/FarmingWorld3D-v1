// Shared catalogs: pests & diseases, nutrient deficiencies, growth stages, soils, treatments. Bilingual.
// ctrl = treatment categories that work in-game. sev = base daily spread.
const P=(id,kind,fa,en,sf,se,pf,pe,ctrl,enf,ene,warm)=>({id,kind,fa,en,sym:{fa:sf,en:se},prev:{fa:pf,en:pe},ctrl,enemy:{fa:enf,en:ene},warm});
export const PESTS=[
P('aphid','insect','شته','Aphids','پیچ‌خوردگی برگ، شیرهٔ چسبناک و مورچه روی گیاه','Curled leaves, sticky honeydew and ants on the plant','پایش هفتگی، پرهیز از کود نیتروژنهٔ زیاد','Weekly scouting, avoid excess nitrogen',['bio','insecticide'],'کفشدوزک و مگس شکارگر','Ladybirds and hoverflies',1),
P('mite','mite','کنهٔ تارتن','Spider mites','لکه‌های ریز زرد و تار نازک زیر برگ','Tiny yellow speckles and fine webbing under leaves','حفظ رطوبت مناسب و آبیاری بارانی سبک','Keep humidity up, light overhead rinse',['miticide','bio'],'کنهٔ شکارگر فیتوسیئولوس','Phytoseiulus predatory mites',1),
P('whitefly','insect','سفیدبالک','Whiteflies','ابر سفیدی که با تکان دادن برگ پرواز می‌کند','Clouds of tiny white flies when leaves are shaken','تلهٔ زرد چسبنده و توری درِ گلخانه','Yellow sticky traps and insect nets',['bio','insecticide'],'زنبور انکارزیا','Encarsia parasitoid wasps',1),
P('thrips','insect','تریپس','Thrips','رگه‌های نقره‌ای و لکه‌های سیاه روی برگ و گل','Silvery streaks and black specks on leaves and flowers','تلهٔ آبی، کنترل علف هرز اطراف','Blue traps and weed control',['insecticide','bio'],'سن شکارگر اوریوس','Orius predatory bugs',1),
P('caterpillar','insect','کرم برگ‌خوار','Leaf caterpillars','سوراخ‌های نامنظم در برگ و فضولات سبز','Ragged holes in leaves and green droppings','پوشش توری، جمع‌آوری دستی','Row covers and hand picking',['bio','insecticide'],'زنبور تریکوگراما و باکتری Bt','Trichogramma wasps and Bt bacteria',1),
P('borer','insect','کرم ساقه‌خوار','Stem borers','پژمردگی مرکز بوته و پودر چوب‌مانند در ساقه','Dead heart and sawdust-like frass in stems','تناوب کشت، از بین بردن بقایا','Crop rotation and residue removal',['insecticide','bio'],'زنبور براکونید','Braconid wasps',1),
P('fruitworm','insect','کرم میوه (کدلینگ‌مات)','Fruit worms (codling moth)','سوراخ ورودی کوچک و فضولات در میوه','Small entry holes and frass inside fruit','تلهٔ فرومونی و جمع‌آوری میوهٔ آلوده','Pheromone traps and removal of fallen fruit',['bio','insecticide'],'زنبور تریکوگراما','Trichogramma wasps',1),
P('fruitfly','insect','مگس میوه','Fruit flies','لکه‌های نرم و فرورفته و لارو سفید در میوه','Soft sunken spots and white larvae in fruit','برداشت به‌موقع و تلهٔ پروتئینی','Timely harvest and protein bait traps',['bio','insecticide'],'زنبور پارازیتوئید','Parasitoid wasps',1),
P('weevil','insect','سرخرطومی','Weevils','دندانه‌دار شدن لبهٔ برگ و دانهٔ سوراخ‌شده','Notched leaf margins and bored seeds','انبار تمیز و مبارزهٔ زراعی','Clean storage and crop hygiene',['insecticide','bio'],'نماتد حشره‌کش','Entomopathogenic nematodes',1),
P('scale','insect','شپشک','Scale insects','برآمدگی‌های قهوه‌ای روی شاخه و برگ و شیره چسبناک','Brown bumps on twigs and leaves with sticky honeydew','هرس و روغن‌پاشی زمستانه','Pruning and dormant oil spray',['insecticide','bio'],'زنبور پارازیتوئید','Parasitoid wasps',0),
P('leafminer','insect','مینوز برگ','Leaf miners','تونل‌های مارپیچ سفید در برگ','White winding tunnels inside leaves','حذف برگ‌های آلوده','Remove infested leaves',['bio','insecticide'],'زنبور دیگلیفوس','Diglyphus wasps',1),
P('wireworm','insect','کرم سیم‌دار و طوقه‌بر','Wireworms & cutworms','بوته‌های بریده‌شده در طوقه و سوراخ در غده','Plants cut at the base and holes in tubers','شخم عمیق تابستانه و تناوب','Deep summer tillage and rotation',['insecticide','nematicide'],'نماتد حشره‌کش','Entomopathogenic nematodes',0),
P('nematode','nematode','نماتد ریشه‌گره','Root-knot nematodes','گره‌های متورم روی ریشه و کوتولگی بوته','Swollen galls on roots and stunted plants','تناوب با غلات، آفتاب‌دهی خاک','Rotation with cereals, soil solarisation',['nematicide','cultural'],'قارچ‌های شکارگر نماتد','Nematode-trapping fungi',1),
P('powdery','fungal','سفیدک پودری','Powdery mildew','پودر سفید روی برگ‌ها','White powdery film on leaves','تهویه، فاصلهٔ کاشت مناسب','Airflow and proper spacing',['fungicide','bio'],'قارچ آمپلومایسس','Ampelomyces fungus',1),
P('downy','fungal','سفیدک دروغی','Downy mildew','لکهٔ زرد روی برگ و کپک خاکستری زیر آن','Yellow patches on top, grey mould beneath','آبیاری صبح، رقم مقاوم','Morning irrigation, resistant varieties',['fungicide','cultural'],'باکتری باسیلوس','Bacillus bio-fungicide',0),
P('rust','fungal','زنگ','Rust','جوش‌های نارنجی‌زنگاری روی برگ','Orange-rust pustules on leaves','رقم مقاوم، بذر سالم','Resistant varieties and clean seed',['fungicide'],'—','—',0),
P('blight','fungal','بلایت (سوختگی برگ)','Blight','لکه‌های قهوه‌ای بزرگ و پوسیدگی سریع','Large brown lesions and rapid rot','تناوب، رقم مقاوم، آبیاری قطره‌ای','Rotation, resistant varieties, drip irrigation',['fungicide','cultural'],'—','—',0),
P('rootrot','fungal','پوسیدگی ریشه','Root rot','پژمردگی با وجود خاک مرطوب، ریشهٔ قهوه‌ای','Wilting in wet soil with brown rotten roots','زهکشی خوب و پرهیز از آبیاری زیاد','Good drainage and avoid overwatering',['fungicide','cultural'],'قارچ تریکودرما','Trichoderma fungus',0),
P('damping','fungal','مرگ گیاهچه','Damping-off','باریک شدن طوقه و افتادن گیاهچه','Pinched stem base and collapsing seedlings','خاک سالم و بذر ضدعفونی','Sterile soil and treated seed',['fungicide','bio'],'قارچ تریکودرما','Trichoderma fungus',0),
P('graymold','fungal','کپک خاکستری','Grey mould','کپک خاکستری پشمالو روی گل و میوه','Fuzzy grey mould on flowers and fruit','تهویه و حذف بقایای آلوده','Ventilation and removal of infected debris',['fungicide','cultural'],'قارچ تریکودرما','Trichoderma fungus',0),
P('scab','fungal','لکه‌سیاه (جرب)','Scab','لکه‌های زیتونی-سیاه روی برگ و میوه','Olive-black spots on leaves and fruit','جمع‌آوری برگ‌های افتاده','Collect fallen leaves',['fungicide'],'—','—',0),
P('wilt','fungal','پژمردگی آوندی','Vascular wilt','پژمردگی یک‌طرفه با وجود آبیاری','One-sided wilting despite watering','رقم مقاوم، تناوب بلندمدت','Resistant varieties, long rotation',['cultural','fungicide'],'—','—',1),
P('smut','fungal','سیاهک','Smut','سنبله‌های سیاه و پودری','Black powdery heads','بذر ضدعفونی‌شده','Treated seed',['fungicide'],'—','—',0),
P('anthracnose','fungal','آنتراکنوز','Anthracnose','لکه‌های فرورفتهٔ تیره روی میوه و برگ','Dark sunken lesions on fruit and leaves','هرس و تهویه تاج','Pruning and canopy airflow',['fungicide','cultural'],'—','—',1),
P('bactspot','bacterial','لکهٔ باکتریایی','Bacterial leaf spot','لکه‌های آب‌سوخته با هالهٔ زرد','Water-soaked spots with yellow halo','بذر سالم، پرهیز از کار در برگ خیس','Clean seed, avoid handling wet foliage',['bactericide','cultural'],'—','—',1),
P('fireblight','bacterial','آتشک','Fire blight','سوختگی شاخه مثل آسیب آتش و خمیدگی نوک','Scorched shoots with shepherd-crook tips','هرس شاخهٔ آلوده با ضدعفونی ابزار','Prune infected shoots, disinfect tools',['bactericide','cultural'],'—','—',0),
P('canker','bacterial','شانکر و سرطان شاخه','Canker','زخم‌های فرورفته و صمغ‌ریزی روی شاخه','Sunken wounds and gumming on branches','هرس خشک و ضدعفونی ابزار','Dry-weather pruning and tool hygiene',['bactericide','cultural'],'—','—',0),
P('mosaic','viral','ویروس موزاییک','Mosaic virus','لکه‌های روشن و تیره روی برگ و کوتولگی','Light-and-dark mottling and stunting','کنترل ناقل، حذف بوتهٔ آلوده','Vector control, rogue infected plants',['cultural'],'—','—',1),
P('leafcurl','viral','ویروس پیچیدگی برگ','Leaf curl virus','پیچ‌خوردگی و زردی برگ جوان','Curling and yellowing of young leaves','کنترل سفیدبالک، توری گلخانه','Whitefly control and nets',['cultural'],'—','—',1)
];
export const PEST_BY_ID=Object.fromEntries(PESTS.map(p=>[p.id,p]));
// pest pools by morphology
export const POOL={
 cereal:['aphid','borer','rust','smut','blight','rootrot'],tall:['borer','aphid','rust','smut','caterpillar','blight'],paddy:['borer','blight','rootrot','weevil','aphid','smut'],
 legume:['aphid','weevil','rust','rootrot','mosaic','wilt'],leafy:['aphid','caterpillar','downy','damping','leafminer','graymold'],brassica:['aphid','caterpillar','downy','rootrot','bactspot','whitefly'],
 fruitveg:['whitefly','mite','thrips','blight','graymold','wilt','mosaic','nematode','bactspot'],cucurbit:['aphid','whitefly','mite','powdery','downy','wilt','mosaic'],
 root:['wireworm','nematode','blight','rootrot','aphid','mosaic'],tuber:['wireworm','nematode','blight','rootrot','aphid','mosaic'],bulb:['thrips','rootrot','downy','leafminer','blight'],
 herb:['aphid','mite','powdery','rootrot','graymold','caterpillar'],shrub:['aphid','mite','powdery','scale','graymold','rootrot'],forage:['aphid','weevil','rust','rootrot','caterpillar'],
 flower:['aphid','thrips','graymold','powdery','mite','rootrot'],tree:['fruitworm','aphid','scab','canker','powdery','mite','scale','fruitfly','anthracnose'],
 vine:['powdery','downy','graymold','mite','fruitworm','anthracnose'],palm:['weevil','scale','rootrot','borer','anthracnose']
};
export const DEF=[
 {id:'N',fa:'کمبود نیتروژن',en:'Nitrogen deficiency',sf:'زردی برگ‌های پایینی و رشد کند',se:'Yellowing of lower leaves and slow growth'},
 {id:'P',fa:'کمبود فسفر',en:'Phosphorus deficiency',sf:'رنگ بنفش برگ‌ها و ریشهٔ ضعیف',se:'Purplish leaves and weak roots'},
 {id:'K',fa:'کمبود پتاسیم',en:'Potassium deficiency',sf:'سوختگی حاشیهٔ برگ‌های مسن',se:'Scorched margins on older leaves'},
 {id:'Fe',fa:'کمبود آهن',en:'Iron deficiency',sf:'زردی بین رگبرگ‌ها در برگ جوان (خاک آهکی)',se:'Interveinal yellowing of young leaves (calcareous soil)'},
 {id:'Ca',fa:'کمبود کلسیم',en:'Calcium deficiency',sf:'پوسیدگی ته میوه',se:'Blossom-end rot'},
 {id:'B',fa:'کمبود بور',en:'Boron deficiency',sf:'ساقهٔ توخالی و مرگ نقطهٔ رشد',se:'Hollow stems and dying growing points'},
 {id:'Zn',fa:'کمبود روی',en:'Zinc deficiency',sf:'برگ کوچک و نوار سفید روی برگ',se:'Small leaves with pale banding'},
 {id:'Mg',fa:'کمبود منیزیم',en:'Magnesium deficiency',sf:'زردی بین رگبرگ در برگ مسن',se:'Interveinal yellowing on older leaves'}
];
export const DEF_BY_MORPH={cereal:['N','Zn','P'],tall:['N','Zn','K'],paddy:['N','Zn','K'],legume:['P','K','Fe'],leafy:['N','Mg','Ca'],brassica:['B','N','Ca'],fruitveg:['Ca','K','Mg'],cucurbit:['K','Mg','N'],root:['B','K','P'],tuber:['K','Mg','N'],bulb:['N','K','Fe'],herb:['N','Fe','Mg'],shrub:['Fe','N','K'],forage:['N','K','P'],flower:['N','Fe','K'],tree:['Zn','Fe','N','K'],vine:['K','Mg','B'],palm:['K','Mg','Fe']};
// growth stage keys (user's 17-step cycle + perennial extras)
export const STAGES={
 landprep:['آماده‌سازی زمین','Land preparation'],soilprep:['آماده‌سازی خاک','Soil preparation'],seedsel:['انتخاب بذر یا نهال','Seed / sapling selection'],seedprep:['آماده‌سازی بذر','Seed preparation'],
 sow:['کاشت','Sowing / planting'],germ:['جوانه‌زنی','Germination'],emerge:['سبزشدن','Emergence'],root:['رشد ریشه','Root growth'],shoot:['رشد ساقه و برگ','Shoot & leaf growth'],veg:['رشد رویشی','Vegetative growth'],
 dormancy:['خواب زمستانه','Winter dormancy'],budbreak:['بیدار شدن جوانه','Bud break'],flower:['گل‌دهی','Flowering'],pollin:['گرده‌افشانی','Pollination'],set:['تشکیل میوه/دانه','Fruit / seed set'],fill:['پرشدن و رشد محصول','Filling & growth'],
 ripen:['رسیدگی','Ripening'],harvest:['برداشت','Harvest'],post:['نگهداری پس از برداشت','Post-harvest storage']
};
export const SOILS={sand:['شنی','Sandy'],clay:['رسی','Clay'],loam:['لومی','Loam'],silt:['سیلتی','Silty'],calcareous:['آهکی','Calcareous'],acidic:['اسیدی','Acidic'],alkaline:['قلیایی','Alkaline'],volcanic:['آتشفشانی','Volcanic'],alluvial:['آبرفتی','Alluvial'],organic:['غنی از مواد آلی','Organic-rich']};
export const SOIL_PROPS={ // awc = water capacity fraction, drain 0..1, om base %, tex label
 sand:{awc:.08,drain:.95,om:.8,fert:.5},clay:{awc:.18,drain:.25,om:2.2,fert:.8},loam:{awc:.16,drain:.7,om:2.5,fert:1},silt:{awc:.17,drain:.55,om:2,fert:.9},calcareous:{awc:.12,drain:.8,om:1.5,fert:.75},
 acidic:{awc:.13,drain:.7,om:2.5,fert:.65},alkaline:{awc:.12,drain:.6,om:1.2,fert:.6},volcanic:{awc:.15,drain:.8,om:3.5,fert:1.1},alluvial:{awc:.17,drain:.6,om:2.8,fert:1.15},organic:{awc:.22,drain:.35,om:9,fert:1.1}
};
