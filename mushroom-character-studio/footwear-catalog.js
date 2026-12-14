// Stylized, rig-compatible studies of the real model silhouettes in the supplied charts.
// Height landmarks: rear collar, peak of ankle, instep, vamp, toe. Each line
// also specifies widths, length, sole tooling, material colors and panel artwork.
export const shoeCatalog={
 groveHigh: ['Grove High', 'Classics', [.154,.187,.122,.077,.061], [.088,.113,.124,.116], .215,'cup','grove','#e36c3e','#282b38','#fff0d9','padded'],
 j2: ['Air Jordan 2', 'Jordan', [.128,.174,.095,.043,.019], [.080,.096,.109,.083], .208,'wedge','j2','#eeeeef','#a91f36','#25232c','three'],
 j3: ['Air Jordan 3', 'Jordan', [.111,.151,.100,.055,.023], [.093,.103,.116,.091], .217,'air','elephant','#eeeae7','#c32a35','#ece6e0','mid'],
 j4: ['Air Jordan 4', 'Jordan', [.119,.163,.106,.062,.024], [.096,.105,.120,.092], .219,'air','cage','#e2e1e1','#b42637','#efe9e6','mid'],
 j5: ['Air Jordan 5', 'Jordan', [.144,.190,.121,.058,.024], [.087,.105,.119,.087], .221,'shark','shark','#f3f0ee','#ca2638','#1d1c24','mid'],
 j6: ['Air Jordan 6', 'Jordan', [.136,.204,.116,.053,.024], [.091,.103,.113,.084], .222,'shark','panel6','#efe7e9','#c42a39','#efefef','mid'],
 j11: ['Air Jordan 11', 'Jordan', [.121,.166,.108,.062,.033], [.080,.102,.110,.092], .225,'wave','patent','#211f27','#a32238','#f3ece8','cord'],
 j12: ['Air Jordan 12', 'Jordan', [.154,.208,.124,.065,.030], [.086,.105,.115,.094], .215,'wave','sunrise','#f5eee9','#bd2037','#bd2037','cord'],
 chuck: ['Converse Chuck Taylor All Star', 'Classics', [.174,.209,.119,.047,.031], [.067,.082,.097,.076], .232,'foxing','canvas','#222025','#f2ece0','#f4ede0','high'],
 superstar: ['Adidas Originals Superstar', 'Classics', [.053,.078,.081,.046,.035], [.077,.092,.106,.092], .212,'shell','shell','#f4efea','#24222a','#e7dfd2','low'],
 corsair: ['Onitsuka Tiger Corsair', 'Runners', [.066,.081,.083,.042,.030], [.071,.085,.100,.070], .229,'runner','tiger','#ce8b22','#2c2527','#d9c4a0','low'],
 cortez: ['Nike Cortez', 'Runners', [.060,.081,.078,.044,.026], [.065,.082,.100,.074], .221,'runner','swoosh','#f2ece6','#912838','#f0e8df','low'],
 oldskool: ['Vans Old Skool', 'Skate', [.059,.077,.079,.039,.025], [.079,.090,.106,.083], .219,'foxing','jazz','#201f24','#eee8dc','#f1e7d8','low'],
 checker: ['Vans Checkerboard Slip-On', 'Skate', [.052,.065,.080,.052,.028], [.078,.094,.110,.087], .215,'foxing','checker','#d7d0c2','#34313a','#f0e7da','none'],
 stansmith: ['Adidas Originals Stan Smith', 'Classics', [.063,.078,.073,.038,.017], [.073,.087,.100,.073], .211,'cup','stan','#f6f3eb','#406148','#e8e6db','low'],
 airforce: ['Nike Air Force 1', 'Classics', [.060,.082,.088,.052,.028], [.082,.099,.113,.094], .213,'platform','tonal','#f4f1eb','#d0c9bc','#efede7','low'],
 airmax: ['Nike Air Max 90', 'Runners', [.071,.111,.097,.049,.025], [.090,.106,.117,.091], .227,'air','max90','#e8e3e4','#bb293a','#e8e5dd','low'],
 dunk: ['Nike SB Dunk Low', 'Skate', [.077,.101,.091,.057,.035], [.080,.103,.113,.092], .218,'cup','dunk','#eef0ee','#35567c','#e9e5db','fat'],
 yeezy: ['Adidas Yeezy Boost 350', 'Runners', [.081,.090,.116,.056,.023], [.082,.106,.120,.088], .229,'rib','knit','#c0b4a5','#494447','#c8bcad','cord']
};
const special={jordan:'Jordan',samba:'Classics',tallboot:'Extras',classic:'Extras'};
export const footwearGroup=id=>special[id]??shoeCatalog[id]?.[1];
export const footwearGroups=['All','Jordan','Classics','Skate','Runners','Extras'];
